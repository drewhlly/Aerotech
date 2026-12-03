// Exercise the employer and employee entry points with a disposable in-memory database.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { mock } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { payrollApprovalProgress } from "../src/lib/payroll-approval-progress.ts";

const database = new PGlite();
const query = async (sql, args = []) => {
  const result = await database.query(sql, args);
  return { ...result, rowCount: result.rows.length || result.affectedRows || 0 };
};
class Pool {
  query = query;
  async connect() { return { query, release() {} }; }
  async end() {}
}
const company = randomUUID(), foreign = randomUUID();
const people = [randomUUID(), randomUUID(), randomUUID()];
const payrollPeople = [randomUUID(), randomUUID(), randomUUID()];
const stages = ["hr", "finance", "ceo"];
let employer = null;
let reviewer = null;
mock.module("../src/lib/employer-session.ts", { namedExports: {
  db: () => new Pool(), currentEmployer: async (requireService = true) => { assert.equal(requireService, true); return employer; },
} });
mock.module("../src/lib/employee-auth.ts", { namedExports: {
  currentEmployee: async () => reviewer,
} });

const payrollRun = await import("../src/app/api/payroll/run/route.ts");
const payrollReview = await import("../src/app/api/employee/payroll/review/route.ts");
const origin = "https://app.example.invalid";
const month = "2026-10";
const check = (period = month) => payrollRun.GET(new Request(origin + "/api/payroll/run?month=" + period));
const prepare = () => payrollRun.POST(new Request(origin + "/api/payroll/run", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ month }),
}));
const decide = (runId, decision, note) => payrollReview.POST(new Request(origin + "/api/employee/payroll/review", {
  method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify({ runId, decision, note }),
}));
const addCompensation = index => query(`
  INSERT INTO payroll_employees(id,employer_id,workforce_employee_id,full_name,email,monthly_gross_ngn,basic_salary_ngn,salary_band)
  VALUES($1,$2,$3,$4,$5,100000,50000,$6)
`, [payrollPeople[index], company, people[index], "Fixture Person " + index, `person${index}@example.invalid`, index === 0 ? "junior" : null]);

try {
  for (const match of readFileSync("scripts/migrate.mjs", "utf8").matchAll(/"(\d{3}_[^"]+\.sql)"/g)) {
    await database.exec(readFileSync("database/" + match[1], "utf8"));
  }
  for (const id of [company, foreign]) await query(`
    INSERT INTO employer_accounts(id,company_name,company_email,admin_first_name,admin_last_name,phone,country,password_hash)
    VALUES($1,'Disposable company',$2,'Test','Owner','000','Nigeria','test-only')
  `, [id, id + "@example.invalid"]);
  for (const [i, id] of people.entries()) {
    await query(`
      INSERT INTO workforce_employees(id,employer_id,employee_number,first_name,last_name,email,job_title,department,location,employment_status)
      VALUES($1,$2,$3,'Test','Approver',$4,'Approver','Operations','Head office','active')
    `, [id, company, "FIXTURE-" + i, `person${i}@example.invalid`]);
  }
  await addCompensation(0);
  await addCompensation(1);
  await query("INSERT INTO salary_bands(employer_id,band,monthly_gross,basic,housing,transport) VALUES($1,'junior',200000,100000,20000,10000)", [company]);
  await query("UPDATE payroll_employees SET other_deductions_ngn=500000 WHERE id=$1", [payrollPeople[1]]);

  assert.equal((await check()).status, 401);
  employer = company;
  assert.equal((await check("2026-99")).status, 400);
  const before = await check();
  assert.equal(before.status, 200);
  assert.equal(before.headers.get("cache-control"), "private, no-store");
  const blocked = await before.json();
  assert.equal(blocked.ready, false);
  assert.deepEqual(new Set(blocked.exceptions.map(item => item.code)), new Set([
    "MISSING_COMPENSATION", "INVALID_COMPENSATION", "MISSING_APPROVAL_ASSIGNMENTS",
  ]));
  assert.equal((await prepare()).status, 422);
  assert.equal((await query("SELECT COUNT(*)::int AS count FROM payroll_runs")).rows[0].count, 0);
  assert.equal(Number((await query("SELECT monthly_gross_ngn FROM payroll_employees WHERE id=$1", [payrollPeople[0]])).rows[0].monthly_gross_ngn), 100000,
    "Neither read-only validation nor a blocked prepare saves band projections");

  await addCompensation(2);
  await query("UPDATE payroll_employees SET other_deductions_ngn=0 WHERE id=$1", [payrollPeople[1]]);
  const warning = await (await check()).json();
  assert.equal(warning.ready, true);
  assert.equal(warning.includedEmployees, 3);
  assert.equal(warning.exceptions[0].severity, "warning");
  for (const [i, stage] of stages.entries()) await query(
    "INSERT INTO payroll_stage_approvers(employer_id,stage,employee_id) VALUES($1,$2,$3)", [company, stage, people[i]],
  );
  assert.equal((await (await check()).json()).exceptions.length, 0);

  await query("UPDATE payroll_employees SET other_deductions_ngn=500000 WHERE id=$1", [payrollPeople[1]]);
  assert.equal((await prepare()).status, 422, "POST rechecks changes since successful GET");
  await query("UPDATE payroll_employees SET other_deductions_ngn=0 WHERE id=$1", [payrollPeople[1]]);
  const response = await prepare();
  assert.equal(response.status, 201);
  const snapshot = await response.json();
  assert.equal(snapshot.gross, 400000, "Payroll uses the current salary band projection");
  assert.equal(snapshot.status, "awaiting_hr");
  const effectiveGross = await query("SELECT p.monthly_gross_ngn AS compensation,i.gross AS snapshot FROM payroll_run_items i JOIN payroll_employees p ON p.id=i.employee_id WHERE i.run_id=$1 AND p.id=$2", [snapshot.runId, payrollPeople[0]]);
  assert.deepEqual([Number(effectiveGross.rows[0].compensation), Number(effectiveGross.rows[0].snapshot)], [200000, 200000]);
  assert.equal((await (await prepare()).json()).runId, snapshot.runId, "Repeat prepare loads the saved run");

  reviewer = { id: people[1], employer_id: company };
  assert.equal((await decide(snapshot.runId, "approved")).status, 403);
  reviewer = { id: people[0], employer_id: company };
  assert.equal((await decide(snapshot.runId, "approved", "Fixture HR approval")).status, 200);
  const inFinance = await (await check()).json();
  assert.equal(inFinance.status, "awaiting_finance");
  assert.deepEqual(payrollApprovalProgress(inFinance.status, inFinance.reviews).map(stage => stage.state),
    ["Approved", "Awaiting review", "Not recorded"]);
  assert.equal(inFinance.reviews[0].note, "Fixture HR approval");

  reviewer = { id: people[1], employer_id: company };
  const pending = await (await payrollReview.GET()).json();
  assert.equal(pending.awaitingReview[0].reviews[0].stage, "hr");
  assert.equal(pending.awaitingReview[0].reviews[0].note, undefined, "Employee timeline omits internal notes");
  assert.equal((await decide(snapshot.runId, "rejected", "Fixture finance exception")).status, 200);
  const rejected = await (await check()).json();
  assert.deepEqual(payrollApprovalProgress(rejected.status, rejected.reviews).map(stage => stage.state),
    ["Approved", "Rejected", "Not reached"]);
  reviewer = { id: people[2], employer_id: company };
  assert.equal((await decide(snapshot.runId, "approved")).status, 409);

  employer = foreign;
  const foreignCheck = await (await check()).json();
  assert.equal(foreignCheck.runId, undefined);
  assert.equal(foreignCheck.includedEmployees, 0);
  assert.equal(foreignCheck.exceptions.some(item => item.code === "EMPTY_PAYROLL"), true);

  console.log("PASS payroll preflight, transaction revalidation, saved totals, stage tracking, note visibility, and tenant isolation.");
} finally {
  await database.close();
}

import { syncSalaryBands } from "@/lib/salary-bands";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/employer-session";
import { checkPayrollInputs } from "@/lib/payroll-preflight";
import { payrollApprovalStages, payrollStageLabels } from "@/lib/payroll-approval-progress";

export async function preparePayroll(employerId: string, month: string, mode: "prepare" | "preflight" = "prepare") {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return NextResponse.json({ error: "Use YYYY-MM" }, { status: 400 });
  if (month < "2026-01") return NextResponse.json({ error: "These calculation rules apply to payroll from January 2026" }, { status: 400 });
  const pool = db();
  try {
    const client = await pool.connect();
    try {
      const prepare = mode === "prepare";
      await client.query(prepare ? "BEGIN" : "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
      // Serialize duplicate prepares. Preflight takes a read-only snapshot and does not lock the employer.
      if (prepare) await client.query("SELECT id FROM employer_accounts WHERE id=$1 FOR UPDATE", [employerId]);
      const period = month + "-01";
      const existing = await client.query(`
        SELECT r.id,r.status,r.gross_total,r.deduction_total,r.net_total,
          COALESCE(SUM(i.paye),0) AS paye,COALESCE(SUM(i.employer_pension),0) AS employer_pension
        FROM payroll_runs r LEFT JOIN payroll_run_items i ON i.run_id=r.id
        WHERE r.employer_id=$1 AND r.payroll_month=$2::date GROUP BY r.id
      `, [employerId, period]);
      if (existing.rows.length) {
        const run = existing.rows[0];
        const reviews = await client.query(`
          SELECT stage,decision,reviewed_at AS "reviewedAt",note FROM payroll_stage_reviews
          WHERE employer_id=$1 AND run_id=$2
        `, [employerId, run.id]);
        await client.query("COMMIT");
        return NextResponse.json({
          runId: run.id, status: run.status, alreadyPrepared: true, reviews: reviews.rows,
          gross: Number(run.gross_total), deductions: Number(run.deduction_total), net: Number(run.net_total),
          paye: Number(run.paye), employerPension: Number(run.employer_pension),
        });
      }

      const company = await client.query("SELECT country FROM employer_accounts WHERE id=$1", [employerId]);
      const country = String(company.rows[0]?.country || "").trim();
      const missing = await client.query(`
        SELECT COUNT(*)::int AS count FROM workforce_employees w
        WHERE w.employer_id=$1 AND w.employment_status IN ('active','probation','on_leave')
          AND NOT EXISTS (
            SELECT 1 FROM payroll_employees p WHERE p.employer_id=w.employer_id
              AND (p.workforce_employee_id=w.id OR (p.workforce_employee_id IS NULL AND LOWER(p.email)=LOWER(w.email)))
          )
      `, [employerId]);
      // Actual preparation syncs bands inside the employer transaction before calculating.
      // Payroll compensation and band writes take this same employer lock.
      if (prepare) await syncSalaryBands(client, employerId);
      // Project the currently effective salary bands without persisting anything during preflight.
      // The same rows are validated again before preparing an actual immutable snapshot.
      const employees = await client.query(`
        SELECT p.id,p.full_name,p.annual_rent_relief_ngn,p.other_deductions_ngn,
          p.pension_enabled,p.nhf_enabled,p.tax_exempt,
          COALESCE(b.monthly_gross,p.monthly_gross_ngn) AS monthly_gross_ngn,
          COALESCE(b.basic,p.basic_salary_ngn) AS basic_salary_ngn,
          COALESCE(b.housing,p.housing_allowance_ngn) AS housing_allowance_ngn,
          COALESCE(b.transport,p.transport_allowance_ngn) AS transport_allowance_ngn
        FROM payroll_employees p
        LEFT JOIN workforce_employees w ON w.employer_id=p.employer_id
          AND (w.id=p.workforce_employee_id OR (p.workforce_employee_id IS NULL AND LOWER(w.email)=LOWER(p.email)))
        LEFT JOIN salary_bands b ON b.employer_id=p.employer_id AND b.band=p.salary_band
        WHERE p.employer_id=$1 AND p.active=TRUE AND (w.id IS NULL OR w.employment_status IN ('active','probation','on_leave'))
        ORDER BY p.full_name,p.id
      `, [employerId]);
      const sanctions = await client.query(`
        SELECT employee_id,COALESCE(SUM(amount_ngn),0) AS amount FROM payroll_sanctions
        WHERE employer_id=$1 AND payroll_month=$2 AND status='approved' GROUP BY employee_id
      `, [employerId, period]);
      const assigned = await client.query("SELECT stage FROM payroll_stage_approvers WHERE employer_id=$1", [employerId]);
      const sanctionMap = new Map<string, number>(sanctions.rows.map((row: { employee_id: string; amount: string }) => [row.employee_id, Number(row.amount)]));
      const { exceptions, items, includedEmployees } = checkPayrollInputs({
        country, employees: employees.rows, missingCompensation: missing.rows[0].count, sanctions: sanctionMap,
        missingApprovers: payrollApprovalStages.filter(stage => !assigned.rows.some(row => row.stage === stage)).map(stage => payrollStageLabels[stage]),
      });
      const blocking = exceptions.find(exception => exception.severity === "blocking");
      const report = { month, includedEmployees, exceptions, ready: !blocking };
      if (!prepare) {
        await client.query("COMMIT");
        return NextResponse.json(report);
      }
      if (blocking) {
        await client.query("ROLLBACK");
        const setupRequired = blocking.code === "MISSING_COMPENSATION" || blocking.code === "EMPTY_PAYROLL";
        return NextResponse.json({
          error: blocking.message, code: setupRequired ? "PAYROLL_SETUP_REQUIRED" : "PAYROLL_VALIDATION_FAILED",
          ...(setupRequired ? { setupUrl: "/dashboard/employer/payroll/setup" } : {}), ...report,
        }, { status: 422 });
      }

      const sums = items.reduce(
        (a, e) => ({ gross: a.gross + e.gross, deductions: a.deductions + e.deductions, net: a.net + e.net, paye: a.paye + e.paye, employerPension: a.employerPension + e.employerPension }),
        { gross: 0, deductions: 0, net: 0, paye: 0, employerPension: 0 },
      );
      const runId = randomUUID();
      await client.query(
        "INSERT INTO payroll_runs(id,employer_id,payroll_month,status,gross_total,deduction_total,net_total) VALUES($1,$2,$3,'awaiting_hr',$4,$5,$6)",
        [runId, employerId, period, sums.gross.toFixed(2), sums.deductions.toFixed(2), sums.net.toFixed(2)],
      );
      for (const e of items) await client.query(
        "INSERT INTO payroll_run_items(id,run_id,employee_id,gross,pension,other_deductions,net,paye,nhf,sanctions,employer_pension) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)",
        [randomUUID(), runId, e.id, e.gross, e.employeePension, e.otherDeductions, e.net, e.paye, e.nhf, e.sanctions, e.employerPension],
      );
      await client.query("COMMIT");
      return NextResponse.json({ runId, status: "awaiting_hr", reviews: [], exceptions, ...sums }, { status: 201 });
    } catch {
      await client.query("ROLLBACK").catch(() => {});
      return NextResponse.json({ error: "Payroll data could not be checked. Please retry." }, { status: 503 });
    } finally {
      client.release();
    }
  } catch {
    return NextResponse.json({ error: "Payroll data could not be checked. Please retry." }, { status: 503 });
  } finally {
    await pool.end();
  }
}

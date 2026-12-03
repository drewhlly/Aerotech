"use client";

import Link from "next/link";
import { useState } from "react";
import PayrollApprovalProgress from "@/components/payroll-approval-progress";
import type { PayrollReview } from "@/lib/payroll-approval-progress";
import type { PayrollException } from "@/lib/payroll-preflight";

type PayrollResult = {
  runId: string; status: string; gross: number; deductions: number; net: number;
  paye: number; employerPension: number; reviews: PayrollReview[]; alreadyPrepared?: boolean;
  exceptions?: PayrollException[];
};
type Preflight = { month: string; ready: boolean; includedEmployees: number; exceptions: PayrollException[] };
const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(value);

function ExceptionList({ exceptions }: { exceptions: PayrollException[] }) {
  if (!exceptions.length) return null;
  return <ul className="mt-3 space-y-2" aria-label="Payroll exceptions">
    {exceptions.map((exception, index) => <li key={exception.code + index}
      className={`rounded-lg border p-3 text-sm ${exception.severity === "blocking" ? "border-red-200 bg-red-50 text-red-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
      <span className="font-semibold">{exception.severity === "blocking" ? "Action required: " : "Review: "}</span>
      {exception.message}
    </li>)}
  </ul>;
}

export default function PayrollRunPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [result, setResult] = useState<PayrollResult | null>(null);
  const [report, setReport] = useState<Preflight | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"check" | "prepare" | null>(null);
  const validMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && month >= "2026-01";

  async function runRequest(prepare: boolean) {
    if (busy || !validMonth || (prepare && (!report?.ready || report.month !== month || result))) return;
    setBusy(prepare ? "prepare" : "check");
    setError("");
    // A failed recheck must never leave a stale passing report that enables preparation.
    setReport(null);
    try {
      const response = await (prepare
        ? fetch("/api/payroll/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ month }) })
        : fetch("/api/payroll/run?month=" + encodeURIComponent(month), { cache: "no-store" }));
      const data = await response.json();
      if (data.runId && response.ok) {
        setResult(data as PayrollResult);
      } else if (Array.isArray(data.exceptions) && (response.ok || response.status === 422)) {
        setResult(null);
        setReport(data as Preflight);
      } else {
        throw new Error(data.error || "Payroll could not be checked.");
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Payroll request failed.");
    } finally {
      setBusy(null);
    }
  }

  return <section className="min-h-screen bg-slate-50 p-4 text-slate-900 sm:p-6">
    <div className="mx-auto max-w-3xl space-y-6">
      <header><h1 className="text-2xl font-bold">Prepare payroll</h1>
        <p className="mt-2 text-sm text-slate-600">Check compensation and deductions before opening the approval process. Checking and preparing a run do not transfer funds.</p>
      </header>
      <section className="rounded-xl border bg-white p-6">
        <label htmlFor="payroll-month" className="block text-sm font-semibold">Payroll month</label>
        <input id="payroll-month" type="month" min="2026-01" required value={month} disabled={busy !== null}
          onChange={event => { setMonth(event.target.value); setResult(null); setReport(null); setError(""); }}
          className="mt-2 block rounded-lg border p-3"/>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void runRequest(false)} disabled={busy !== null || !validMonth}
            className="aero-button border border-slate-300 disabled:opacity-50">{busy === "check" ? "Checking…" : result ? "Refresh approval progress" : "Check payroll"}</button>
          {!result && <button type="button" onClick={() => void runRequest(true)}
            disabled={busy !== null || !validMonth || !report?.ready || report.month !== month}
            className="aero-button bg-slate-900 text-white disabled:opacity-50">{busy === "prepare" ? "Preparing…" : "Prepare payroll draft"}</button>}
        </div>
        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      </section>
      {report && <section aria-live="polite" className="aero-card">
        <h2 className="text-lg font-bold">{report.ready ? "Payroll checks passed" : "Resolve payroll exceptions"}</h2>
        <p className="mt-2 text-sm text-slate-600">{report.includedEmployees} employee(s) included. No approval request has been created by this check.</p>
        <ExceptionList exceptions={report.exceptions}/>
        <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-blue-700">
          <Link href="/dashboard/employer/payroll/setup">Review compensation setup</Link>
          <Link href="/dashboard/employer/payroll/approvers">Review approver assignments</Link>
        </div>
      </section>}
      {result && <section aria-live="polite" className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-bold">{result.alreadyPrepared ? "Saved payroll run" : "Payroll draft created"}</h2>
        <p className="mt-2 break-words text-sm text-slate-600">Reference: {result.runId}</p>
        <dl className="mt-4 space-y-3 text-sm">{([
          ["Gross pay", result.gross], ["Deductions", result.deductions], ["PAYE", result.paye],
          ["Employer pension", result.employerPension], ["Net pay", result.net],
        ] as const).map(([label, value]) => <div key={label} className="flex justify-between border-b pb-2">
          <dt>{label}</dt><dd className="font-semibold">{Number.isFinite(value) ? money(value) : "Not available"}</dd>
        </div>)}</dl>
        <ExceptionList exceptions={result.exceptions ?? []}/>
        <PayrollApprovalProgress status={result.status} reviews={result.reviews ?? []}/>
      </section>}
    </div>
  </section>;
}

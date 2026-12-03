import { payrollApprovalProgress, type PayrollReview } from "@/lib/payroll-approval-progress";

export default function PayrollApprovalProgress({ status, reviews }: { status: string; reviews: PayrollReview[] }) {
  const stages = payrollApprovalProgress(status, reviews);
  const dateFormat = new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos",
  });
  return <div className="mt-5">
    <h3 className="font-semibold">Approval progress</h3>
    <ol aria-label="Payroll approval stages" className="mt-2 grid gap-2 sm:grid-cols-3">
      {stages.map(({ stage, label, state, review }) =>
        <li key={stage} aria-current={state === "Awaiting review" ? "step" : undefined}
          className="min-w-0 rounded-lg border border-slate-200 p-3 text-sm">
          <span className="block font-semibold">{label}</span>
          <span className="block text-slate-700">{state}</span>
          {review && Number.isFinite(Date.parse(review.reviewedAt)) &&
            <time className="block text-xs text-slate-600" dateTime={review.reviewedAt}>
              {dateFormat.format(new Date(review.reviewedAt))} WAT
            </time>}
          {review?.note && <p className="mt-1 whitespace-pre-wrap break-words text-xs text-slate-700">{review.note}</p>}
        </li>)}
    </ol>
    <p className="mt-2 text-xs text-slate-600">Approval does not confirm that salaries were transferred.</p>
  </div>;
}

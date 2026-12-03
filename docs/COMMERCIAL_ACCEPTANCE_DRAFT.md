# Aerotech commercial acceptance

Base deployed application: e601ee80e2b520ae7bb58a6466179d27a0c8c5d0. This is a review plan, not a production readiness sign-off. The release can be shown with fictitious data.

## 1. Backup recovery

- Safe evidence: PR #97 uses PostgreSQL 18 with pgvector; its synthetic restore verifies extensions, representative records, similarity query and index restoration.
- Approval boundary: merging PR #97 as written can trigger a job that reads production and uploads an encrypted archive to Aerotech's private Cloudflare backup bucket. Do not trigger that integration without explicit scope approval.
- Acceptance: in a private disposable target with the version and extensions expected by the archive, restore a recent authorized encrypted backup; validate integrity and aggregate row counts for critical entities without exporting records. Verify recovery time, record backup age, inspect warnings, confirm live DB was not written and tear down the test target. Keep only sanitized metrics, deployment IDs and dates as evidence.
- If a usable archive already exists and policy permits access, prefer a controlled restore of that archive over unnecessarily exporting production again.

## 2. Subscription billing

- Run `npm run test:billing` in an isolated fixture. The new case covers a first purchase: non-success and test-mode events never activate, an authentic-shaped mocked callback activates only the selected plan, billing reload reflects activation, and duplicate callbacks do not extend the term. Payment references are not exposed by the GET response.
- For live sign-off, choose a company account intended only for this exercise, an approved plan and its actual server-quoted amount, a human-owned payment method, an owner for reconciliation, and a refund plan if appropriate. Do not create a live checkout session, charge, or refund without specific authorization. Use provider-supported mechanisms only; no synthetic payment callback to production.
- Capture: quoted plan, amount/currency, provider reference in a private record, one settled payment, one active subscription for the chosen company, correct plan and paid-through date, and no duplicates. Keep receipts and account identifiers private.

## 3. Payroll accountant sign-off

Prepare fictitious cases, calculate expected outputs independently from the accountant's cited authority for the pay period and jurisdiction, compare to the application, and record agreement and reviewer. Do not insert rates or call a case compliant based on app output alone. Cases to cover:

| Case | Review evidence |
| --- | --- |
| Standard monthly salary | Taxable base; PAYE, employee and employer pension, net pay, payslip reconciliation |
| Lower and boundary taxable income | Thresholds, bracket transitions, cumulative/rounding treatment |
| Eligible rent relief and housing contributions | Eligibility, caps, documentation, interaction with taxable base |
| Allowances and deductions | Treatment of basic, housing, transport, optional deductions and sanctions; employee versus employer cost |
| Unusual or invalid inputs | Missing compensation, excess deductions, unsupported jurisdiction; preflight blocks creation without a side effect |
| Payroll review | HR → Finance → CEO sequencing, stored calculation snapshot, export and payslip totals match |
| Effective-date boundaries | Confirm rules for the pay period and what remains unsupported outside Nigeria |

Do not run a real payroll or shares of sensitive employee data during this check. No outreach to an accountant is authorized by this draft.

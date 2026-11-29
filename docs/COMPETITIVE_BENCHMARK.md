# Public competitive benchmark

## Week of 30 November 2026

Reviewed 30 November 2026 (Africa/Lagos). Completed public-documentation research for this week; no signed-in competitor testing, pricing comparison, compliance certification or production acceptance is claimed.

### Primary-source evidence

| Product / area | Evidence observed | Official source | Limits |
| --- | --- | --- | --- |
| PaidHR employee payslips | Help guide describes selecting year and month, viewing a payslip and downloading it; also describes consolidated payslips. | https://support.paidhr.com/how-employees-can-view-and-download-payslips-on-paidhr | Documentation only; availability, access enforcement and download behaviour were not tested. |
| PaidHR payroll review | Submission guide describes summary and detailed previews, reviewing figures and submitting for approval. | https://support.paidhr.com/how-to-run-payroll-step-1-submit | Documentation only; no calculation accuracy or statutory compliance inference. Aerotech remains monthly-only and employer-paid from the employer's own bank. |
| SeamlessHR attendance queries | Employee guide describes contesting absent/late status with an actual status and reason, followed by a submission confirmation. | https://support.seamlesshr.com/how-to-contest-attendance-as-an-employee | Documentation only; resolution timing and approval/audit controls were not verified. |

All three URLs were opened and read during this review. These are narrow feature observations, not a vendor ranking. No competitor copy, design, screenshots or code is reproduced.

### Original small Aerotech proposals

| Priority / tier | Proposal | Acceptance evidence before implementation can be called complete |
| --- | --- | --- |
| Quality / Tier 1 candidate | Add a short contextual help note beside the existing payslip period selector: explain which selected month/year will be downloaded and how to correct the period. Use existing authorised data only. | First locate the current selector and confirm the note is absent. Keyboard/screen-reader check and narrow UI test; no new endpoint, fields, permissions or download logic. If protected logic must change, reclassify Tier 2. |
| Accessibility / Tier 1 candidate | Add plain-language recovery guidance to existing attendance permission errors, explaining browser location permission retry and the existing supported fallback. | First verify the current states; do not promise face enrolment when unavailable. Test denied/unavailable location states with mocks and keyboard focus. No attendance event writes or provider changes. |
| Payroll integrity / Tier 2 specification only | Explore an approval summary that identifies the monthly period, calculation version and changed-input count before approval. Never move or hold employer funds. | Review current implementation and gaps first; require concrete reviewed approval, tenant/role tests, accountant review where calculations are affected, immutable approval evidence and rollback. |
| Data integrity / Tier 2 specification only | Explore an attendance correction-request receipt with status and a reference, preserving the original event and a reasoned review trail. | Verify whether an equivalent already exists. Require concrete reviewed approval, tenant isolation and authorisation tests, audit retention review and rollback before implementation. |

These proposals are not confirmed missing features and are not implemented by this documentation PR. Existing production failures, security and failing checks retain priority over them.

### Aerotech evidence and outstanding blockers

- Main was observed at 442395772d15e0ff824bbecdc9a7453305f6106f. AGENTS.md, CLAUDE.md, docs/ISSUES.md and the daily-report workflow were absent on main; the merged charter remains unverified.
- Approved activation PR #95 remains open at 69e5f41de6cba69a1d744bf3f51baa946aac6b26. CI, face attendance and signed-in checks pass on that head, with Vercel status success. Required branch protection is still unverified; no merge or auto-merge was enabled.
- Checks: https://github.com/drewhlly/Aerotech/actions/runs/45536932012 ; https://github.com/drewhlly/Aerotech/actions/runs/45536931837 ; https://github.com/drewhlly/Aerotech/actions/runs/45536931762
- Known backup recurrence: https://github.com/drewhlly/Aerotech/actions/runs/46243168798 . Draft PR #97 remains unmerged under the production-data hard stop. This review triggered no backup, restore or production-data access.
- Repository report activation remains blocked. No email was sent or delivery claimed. The historical read-only readiness report dated 26 November was reviewed; it is not evidence of a current daily email.
- This standalone file overlaps the placeholder introduced by PR #95. Reconcile the documentation through a normal checked PR before merging both; do not overwrite this week's evidence with the placeholder.

## Review cadence

Weekly on Monday: inspect official public sources and record access date, evidence, limitations and original small proposals. A generated checklist is not research.

Monthly on the first: review dependency majors, costs, backups/restore evidence, access/rotation and compliance. The monthly review is not due on 30 November. Statutory changes require official sources, accountant review and Tier 2 approval. No production data or migrations may be accessed.

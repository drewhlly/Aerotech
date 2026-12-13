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


## Expanded public comparison — 3 December 2026 (WAT)

Status: public-source draft completed; authenticated competitor task testing, accessibility conformance, and Aerotech acceptance are not claimed. Scope follows the six dimensions in the engineering charter (PR #95). PaidHR and SeamlessHR provide local/workforce comparators; Deel provides a global HRIS comparator, not a mandate to copy EOR, payroll funding, or financial products. Sources below were checked on 3 December 2026 unless carried forward from the dated review above. “Not established” means no positive evidence in the sources reviewed, not that a feature is absent.

### Six-dimension evidence matrix

| Dimension | PaidHR | SeamlessHR | Deel | Aerotech opportunity |
| --- | --- | --- | --- | --- |
| **Onboarding** | [First payroll setup](https://support.paidhr.com/getting-started-with-paidhr-onboarding-your-first-payroll-run) documents company details, pay structure, employees and review. [Self/manual onboarding](https://support.paidhr.com/how-to-add-employees-step-1-self-manual-onboarding) documents the employee invitation path. | [Onboarding process](https://support.seamlesshr.com/seamlesshr-onboarding-process-flow) documents offer prerequisites, task templates, progress and conversion to full account. | [HRIS](https://www.deel.com/solutions/hris/) documents configurable onboarding and linked worker records; [candidate-to-contract guide](https://developer.deel.com/api/beta/ats-common-use-cases/from-candidate-to-contract) illustrates a distinct step after offer acceptance. The API guide is beta. | Guided, resumable company setup and a deliberate, duplicate-safe applicant-to-employee transition. Do not introduce a wallet, EOR, or reproduce the competitors' setup sequences. |
| **Payroll verification** | [Submission guide](https://support.paidhr.com/how-to-run-payroll-step-1-submit) documents summary and detailed previews before submission. | [Approve a payroll run](https://support.seamlesshr.com/how-to-approve-a-payroll-run) and [approval list](https://support.seamlesshr.com/how-to-view-approval-list-on-seamlesspayroll) document a separate reviewer flow and visibility. | [Payroll overview](https://www.deel.com/solutions/payroll/) advertises status and variance reporting. Calculation correctness was not independently tested. | Surface actual, distinguishable blocking exceptions and advisories before approval. Retain monthly runs and HR → Finance → CEO sequencing; employer pays from its own bank, not a prepaid wallet. |
| **Attendance fallback** | [Admin absence guide](https://support.paidhr.com/how-to-record-absenteeism-for-employees-on-paidhr-as-an-administrator) documents batch reconciliation separate from clock-in; browser permission fallback is not established. | [Contest attendance](https://support.seamlesshr.com/how-to-contest-attendance-as-an-employee) describes challenging a late/absent status with a reason and receiving confirmation. | [Timesheet submission](https://help.letsdeel.com/hc/en-gb/articles/19409572746257-How-Employees-Can-Submit-Worked-Hours-on-Their-Timesheet) and [approval policy](https://help.letsdeel.com/hc/en-gb/articles/25283347640465-How-to-Configure-and-Manage-Time-Tracking-Submission-Approval-Policies) document submission and approval, not face/location recovery. | Give accurate recovery instructions for unavailable/denied permissions and only show the fallback the tenant supports. Future correction receipts must preserve the original attendance event and cause no payroll adjustments by themselves. |
| **Accessible portals** | [Payslip guide](https://support.paidhr.com/how-employees-can-view-and-download-payslips-on-paidhr) documents period selection and download; [PaidHiring introduction](https://www.paidhr.com/blog/self-onboarding-paidhiring) describes hiring stages and roles. | [Mobile guide](https://support.seamlesshr.com/breeze-app-guide) and [HRMS](https://seamlesshr.com/complete-hr-management-system/) document employee self-service; [recruitment guides](https://support.seamlesshr.com/recruitment-management-system) describe job posting and applicant management. | [HRIS](https://www.deel.com/solutions/hris/) lists worker documents, time off and approvals; [ATS](https://www.deel.com/solutions/hire/ats/) describes recruiting stages. | Put common employee actions within one dashboard activation; make applicant search, results, status, and timelines keyboard-readable. These sources identify tasks, not WCAG conformance or competitor keyboard usability. |
| **Reporting** | [Reporting guide](https://support.paidhr.com/how-to-generate-reports) documents summary, variance, journal and requests reports. | [HRMS](https://seamlesshr.com/complete-hr-management-system/) advertises prebuilt reports and configurable dashboards; [report documentation](https://support.seamlesshr.com/report) describes reporting controls. | [Analytics & Reports](https://help.letsdeel.com/hc/en-gb/articles/51143596016401-Getting-Started-with-Analytics-and-Reports) and [field-level access](https://help.letsdeel.com/hc/en-gb/articles/52187768610833-Field-level-permissions-in-Deel-Analytics-Reports-2-0) document report setup and restricted fields. | Prefer action-linked, role-scoped metrics over adding a report builder. Leave real zero visible, distinguish unavailable data, retry without losing good sections, and avoid leaking names/payroll fields through KPI links. |
| **Tenant administration** | [Admin starter guides](https://support.paidhr.com/admins-start-here) document sign-on guidance, profile switching and company locations; do not infer tenant isolation. | [Admin role configuration](https://support.seamlesshr.com/how-to-create-an-admin-role-on-system-control) documents assigning permissions in System Control; enforcement is unverified. | [Review admin permissions](https://help.letsdeel.com/hc/en-gb/articles/20891761386641-How-to-Review-Admin-Permissions) documents admin permission visibility; [Trust Center](https://trust.deel.com/) is vendor-published. | Require server-enforced tenant and role scope for actions, links and reporting. Publish only evidenced Aerotech controls and clear support/privacy routes. Competitor claims are not independent security attestations. |

### Public buyer journey, pricing and trust

| Vendor | Public acquisition evidence | Pricing and trust evidence |
| --- | --- | --- |
| PaidHR | [Homepage](https://www.paidhr.com/) contains Get Started and Pricing routes. | [Pricing](https://www.paidhr.com/pricing) presents packages and support; [security policy](https://www.paidhr.com/information-security-policy) and [privacy policy](https://www.paidhr.com/privacy-policy) disclose separate policies. |
| SeamlessHR | [Nigeria homepage](https://seamlesshr.com/ng/) presents Request a demo as an independent action. | [Pricing](https://seamlesshr.com/pricing/) compares tier features and directs buyers to a quote; [privacy/security hub](https://seamlesshr.com/legal/) groups buyer assurance links. |
| Deel | [Homepage](https://www.deel.com/) has Book a demo and Pricing actions. | [Pricing](https://www.deel.com/pricing/) distinguishes modules and offers; [security overview](https://www.deel.com/security/) and [Trust Center](https://trust.deel.com/) separate product claims from assurance details. |

Public structure check: all three expose a commercial next step on the homepage; two explicitly label a demo in the reviewed homepage text. Each has a public pricing page and a dedicated security-information destination. This is a text/route check, not a measured screen position, completion time, quoted plan cost, or submitted inquiry. The opportunity for Aerotech is to make the employer walkthrough easy to request without starting paid signup, while making employer-only billing and free employee/applicant access clear. Do not invent prices, pickup SLAs, certification badges, marketing metrics, or unsupported payroll capabilities.

### Draft acceptance ledger

Run against an isolated draft build pinned to its commit using synthetic fixtures only. Count user activations, not API calls; include keyboard and touch at 360, 768, and 1280 CSS px where applicable. Record route, viewport, role, fixture, observed result and test run/attachment. A stated target is not a passing test.

| Upgrade | Measurable gate |
| --- | --- |
| **1. Homepage** | A signed-out HR buyer can reach a walkthrough/contact form with one action from the homepage without seeing a checkout or login gate. Focused CTA has a visible focus indicator, destination retains sales intent, and all three viewports have no content clipping/side-scroll. Verify form handoff with a draft/mocked target only. |
| **2. Guided employer setup** | Empty company displays a next step and accurate progress; complete one supported prerequisite, reload, and confirm completed state and next action persist. A failed load shows retry, not 0% or a reset. Employee or unrelated tenant cannot read or complete the setup. |
| **3. Mobile employee portal** | At 360 CSS px, one action each reaches attendance, leave and documents. Tab focus and labels work; permission denied and unavailable location do not record attendance and only offer supported recovery. A selected payslip period is unambiguous and existing date/download authorization remains unchanged. |
| **4. Employer dashboard** | Healthy empty data shows actual zero; fixture outage with no API message shows an explicit unavailable state while healthy cards remain usable. Retry restores affected data without refresh of the whole page; workforce, new hires, requests, and payroll links lead to role-authorized destinations. Repeat with keyboard and at reported viewports. |
| **5. Applicant portal** | From a three-vacancy fixture, searching normalized title, location, employer or employment type returns expected published results; an empty search, no matches and unavailable results are distinguishable. A user can reach their existing application timeline; a separate applicant cannot view it. |
| **6. Payroll** | In a synthetic monthly run, blockers and advisories are distinguishable and can be tied to authorized underlying entries. Blocked submission and out-of-order approvals fail; valid HR → Finance → CEO sequence shows stage and next role. No automated funding, balance mutation, transfer, or false paid label. Accountant review is required before accepting any changed statutory calculations. |
| **7. Hire to employee** | Convert an eligible synthetic hire into exactly one linked employee draft; a repeat or simultaneous request creates no duplicate. Noneligible and wrong-tenant actions fail. Invitation and onboarding have explicit states; no real notification or vacancy publication in acceptance. |
| **8. Pricing and subscription UX** | Signed-out and employer views agree with the approved catalog on amount, currency, cadence, entitlements and eligibility. Quote-only plans remain quote-only; employees/applicants are not directed toward paid plans. An unavailable catalog is explicit, and no payment is collected in acceptance. |
| **9. Customer trust** | Home/contact routes reachable without sign-in give buyers privacy, security and support information and a sales option. Every on-page trust claim maps to current evidence, with role/tenant negative tests where applicable. Do not claim a verified production restore, external certification or response-time guarantee without independent evidence. |
| **10. Competitive benchmark** | Reopen the official links, review against the six charter dimensions, and link this ledger from the review. Track each gap as accepted, implemented, verified, or not in scope with exact evidence. No vendor ranking, authenticated comparison, or Aerotech completion claim based only on public documentation. |

For a later usability study: use the home-to-demo task, browser keyboard traversal, synthetic admin onboarding, and phone-width employee task as the common script. Track successful completion, activations, first error, and recovery. Report timings only after observing equivalent tasks under declared device, network and role conditions. No signup, purchase, outreach, competitor login, production action or preview deployment was undertaken for this draft.

## Review cadence

Weekly on Monday: inspect official public sources and record access date, evidence, limitations and original small proposals. A generated checklist is not research.

Monthly on the first: review dependency majors, costs, backups/restore evidence, access/rotation and compliance. The monthly review is not due on 30 November. Statutory changes require official sources, accountant review and Tier 2 approval. No production data or migrations may be accessed.


## Week of 14 December 2026

Reviewed 14 December 2026 (Africa/Lagos). This week's public-source review is complete. Focus: employee understanding of leave balances and request states. The six-dimension matrix above remains a dated 3 December baseline; no new validation of its other dimensions is claimed. No competitor login, inquiry, purchase, application-data test or statutory research was performed.

### Primary-source observations

| Product | Narrow observation from the official guide | Source opened and read on 14 December | Evidence limit |
| --- | --- | --- | --- |
| PaidHR | Employee guidance describes viewing leave allocation and current balance grouped by policy. | https://support.paidhr.com/how-to-check-your-leave-balance-on-paidhr-as-an-employee | Documentation only; allocation accuracy, accrual rules and permissions were not tested. |
| SeamlessHR | The employee leave guide separates selecting a policy, entering dates/duration and applying from the subsequent approval workflow. It describes progress notifications. | https://support.seamlesshr.com/employee-view-leave-module | Documentation only; no message receipt, approval enforcement or date calculation was verified. |
| Deel | The direct-employee guide distinguishes pending requests from approval/denial and describes guidance when no active policy is assigned. | https://help.letsdeel.com/hc/en-gb/articles/13879240767505-How-Direct-Employees-Can-Request-Time-Off-On-Deel | Documentation only, for the stated employee category; not a Nigerian statutory rule or independent assurance of implementation. |

These are paraphrased task observations, not rankings, accessibility assessments or evidence that Aerotech lacks equivalent features. No vendor layout, copy, code or screenshots are reproduced.

### Original small proposals and acceptance gates

| Tier / proposal | Required evidence before implementation |
| --- | --- |
| Tier 1 candidate: label an existing leave balance with its existing policy name and unit, so employees can distinguish a quantity from a status. | Inspect current UI first; use only fields already authorised and returned. Verify zero remains zero, unavailable data remains explicit, long policy names wrap at phone width, and labels are understandable with keyboard/screen reader. No new endpoint, entitlement calculation or fetch scope. |
| Tier 1 candidate: give the existing leave request list distinct explanatory empty, loading and failed-load messages. Preserve any successfully loaded rows during a retry if the current data layer already supports it. | Confirm the states exist and the gap is real; use synthetic fixtures for no requests, pending request, error and recovery. Never render a fetch failure as no requests. No change to status transitions, approval controls, retention or data access. |
| Tier 2 specification only: investigate a policy-unassigned state that explains why a leave action is unavailable. | Establish the actual server state and role/tenant boundaries first. Any new policy eligibility, permission or workflow behaviour requires a concrete reviewed needs-approval PR, negative tests and rollback; never infer entitlement from missing data. |

No proposal is implemented or accepted as a confirmed product gap by this documentation change. Changes to payroll, leave calculations, statutory rules, privacy or approvals remain Tier 2; accountant review applies where statutory calculations are involved. Aerotech remains monthly-only, with employers paying staff from their own bank.

### Current repository evidence and corrections to historical entries

This section supersedes current-state interpretations of the older snapshots above; their dates and evidence remain historical.

- Main observed at 2d2b447358079907c51f79949608d325fb195b9c. AGENTS.md, CLAUDE.md, docs/ISSUES.md, docs/ENVIRONMENT.md, docs/ROADMAP.md, docs/LAUNCH_READINESS.md, CHANGELOG.md and .github/workflows/daily-report.yml returned 404 at main. The merged charter and repository reporting activation remain unverified/blocked; these files are not being represented as present or approved.
- PR #95 remains open at 69e5f41de6cba69a1d744bf3f51baa946aac6b26 with passing exact-head checks: https://github.com/drewhlly/Aerotech/actions/runs/45536932012 ; https://github.com/drewhlly/Aerotech/actions/runs/45536931837 ; https://github.com/drewhlly/Aerotech/actions/runs/45536931762 . Main reports protected=false and status enforcement off; branch-protection details return 403 and rulesets are empty. No merge or auto-merge is enabled by this review.
- PR #97 was externally merged on 3 December, superseding the older draft/unmerged statement. That merge does not waive the production-data hard stop. This review triggered no backup, restore, archive access or production-data read.
- The 7 December weekly review exists in open PR #106, head 0d28253f61d1721a4844dc9bb5fea91e8de96e7a. Its Actions checks pass, but Vercel preview provisioning remains failed: https://vercel.com/aerotech/aerotech/4QAFk857H9hm9sLNDyzvnGW5dcmM . Resource-specific diagnosis remains tracked in needs-human issue https://github.com/drewhlly/Aerotech/issues/107 ; no blind rerun or application repair was attempted.
- Main's Vercel status is success: https://vercel.com/aerotech/aerotech/7dU7Ex1ycv4gFaEJc8RwMJsJbdu6 . Latest main CI passed: https://github.com/drewhlly/Aerotech/actions/runs/49126632322 . These do not prove real email receipt, payment renewal, device attendance, recipient delivery or independently reconciled leave balances.
- The latest available legacy readiness report remains dated 26 November. Its old main/PR state is superseded by later repository history; it is not a current daily email. The existing readiness task was read only. No email was sent or delivery claimed.
- The December monthly review is already prepared in PR #99; this weekly review does not repeat it. Reconcile pending documentation normally before merge, retaining each week's source evidence. Protected-path scope cannot be established from an absent merged charter; this PR changes only this existing benchmark document.

Risk: documentation may become stale; all observations are dated and proposals require implementation inspection. Rollback: revert the documentation commit through a normal checked PR. No runtime, dependency, permission, deployment or migration changes.

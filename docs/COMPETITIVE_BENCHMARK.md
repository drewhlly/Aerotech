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


## Week of 21 December 2026 — employee document clarity

Reviewed 21 December 2026 (Africa/Lagos). This week's public primary-source review is complete. Scope: employee document discovery, upload guidance and status feedback. No competitor account, file upload, authenticated task test, statutory interpretation, security assurance or accessibility conformance is claimed.

### Primary-source evidence

| Product | Narrow documentation observation | Official source opened and read |
| --- | --- | --- |
| PaidHR | Employee profiles include a Documents tab for assigned documents, including contracts and ID uploads. | https://support.paidhr.com/viewing-and-managing-employee-details-on-paidhr |
| SeamlessHR | Admin document setup includes a name, description, acceptable format and required upload count. | https://support.seamlesshr.com/employee-setting-employee-documents |
| Deel | Workers can locate pending required documents and see the upload date for an uploaded document. The guide separately describes client file-permission management. | https://help.letsdeel.com/hc/en-gb/articles/15011445081745-Uploading-and-Managing-Documents-Into-the-Deel-Platform |

These are paraphrased feature observations, not a ranking or proof of enforcement. No competitor copy, layout, screenshots or code is reproduced. Upload dates do not by themselves prove review, verification or approval.

### Original small Aerotech proposals

| Tier / priority | Proposal and boundary | Evidence needed before implementation is complete |
| --- | --- | --- |
| Tier 1 candidate / quality | Put a short requirements hint beside an existing document picker using only limits already enforced and available in that component. Describe allowed file types and size before selection. Do not invent a limit or change upload validation. | First locate the current component and confirm the gap; verify displayed limits match existing validation. Synthetic allowed/oversized/unsupported-file cases and keyboard/accessible-description checks. Escalate to Tier 2 if an API, storage, privacy or permission change is needed. |
| Tier 1 candidate / accessibility | Make existing upload-in-progress, upload-failed and uploaded feedback distinguishable in text, with a local retry preserving the selected document category where supported. Show a review state only if the existing authorized response actually supplies it. | Inspect existing states first. Mock success, failure and loading at narrow width; confirm an error never appears as success and retry cannot create duplicate submissions. No real upload or production-data access. |
| Tier 2 specification only / privacy and integrity | Explore a receipt distinguishing file received from reviewed or approved, with only authorized existing metadata. Any new receipt record, reviewer action, retention change or document-sharing scope requires concrete reviewed approval. | Check for an equivalent first; define minimal metadata, role/tenant denial tests, duplicate handling, audit and retention requirements, risk and rollback. No document contents or employee identifiers in reports. |

These are proposals, not confirmed missing features or implemented changes. Reuse existing authorized data; no new document collection, identity requirement, expiry rule, notification, payroll effect or paid service is authorized here.

### Current evidence and historical corrections

- Current main: 2d2b447358079907c51f79949608d325fb195b9c. AGENTS.md, CLAUDE.md, docs/ISSUES.md and .github/workflows/daily-report.yml still return 404. The merged engineering charter remains unverified; repository email reporting is blocked and no delivery is claimed.
- The 30 November section above is historical: its statement that PR #97 was unmerged is superseded by GitHub's merged_at of 3 December 2026 10:37 UTC. This review did not merge it or inspect backup logs, artifacts, archives, restore results or production data. Recovery remains unverified.
- Approved activation PR #95 remains open at 69e5f41de6cba69a1d744bf3f51baa946aac6b26. Returned verify, payroll-worked-examples, face-postgres and journeys checks pass on that exact head. Main reports protected=false, rulesets are empty and the protection endpoint returns 403. No merge or auto-merge is enabled.
- Activation evidence: https://github.com/drewhlly/Aerotech/pull/95 ; https://github.com/drewhlly/Aerotech/actions/runs/45536932012 ; https://github.com/drewhlly/Aerotech/actions/runs/45536931837 ; https://github.com/drewhlly/Aerotech/actions/runs/45536931762
- Latest observed main CI succeeded: https://github.com/drewhlly/Aerotech/actions/runs/50596168947 . Main's Vercel commit status is successful: https://vercel.com/aerotech/aerotech/7dU7Ex1ycv4gFaEJc8RwMJsJbdu6 . Neither establishes real workflow acceptance or continuous availability.
- Weekly reviews for 7 and 14 December remain in open PRs #106 and #109. Preserve their dated evidence when reconciling these overlapping documentation PRs through normal checked commits. This review is based on current main and does not replace those pending sections.
- Preview provisioning failures remain tracked at https://github.com/drewhlly/Aerotech/issues/107 . No new failing-resource detail or repair attempt is claimed. A preview failure is not evidence of a production outage.
- The last available read-only readiness report is dated 26 November and contains superseded release claims. It is not a current daily email. Production email receipt, provider-backed renewal, full applicant acceptance, physical-device attendance, recipient delivery and independent real leave reconciliation remain unverified.
- Validation for this change: all three official pages opened and read; documentation-only diff must be verified before merge. Rollback: revert the documentation commit through a normal PR. No application, workflow, migration or infrastructure change is included.

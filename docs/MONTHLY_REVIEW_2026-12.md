# Monthly engineering review — December 2026

Reviewed 1 December 2026 (Africa/Lagos), against main `442395772d15e0ff824bbecdc9a7453305f6106f`.
Scope: repository and package metadata, existing CI evidence, hosting configuration metadata and a billing query. No production application data, migrations, backup archives, secret values or credentials were accessed. No deployment, rotation, email or backup job was triggered.

This is a completed evidence review with unresolved acceptance items, not a claim that operational controls passed. No earlier December monthly review was found in the reviewed repository tree or the latest 100 open/closed issues and PRs.

## Authority and current blockers

- Main still returns 404 for AGENTS.md, CLAUDE.md, docs/ISSUES.md, docs/ENVIRONMENT.md, docs/LAUNCH_READINESS.md and .github/workflows/daily-report.yml. A merged engineering charter and activated daily report remain **unverified**. Proposed files in [PR #95](https://github.com/drewhlly/Aerotech/pull/95) are not main.
- PR #95 remains open on `69e5f41de6cba69a1d744bf3f51baa946aac6b26`. Its [CI](https://github.com/drewhlly/Aerotech/actions/runs/45536932012), [face verification](https://github.com/drewhlly/Aerotech/actions/runs/45536931837) and [signed-in audit](https://github.com/drewhlly/Aerotech/actions/runs/45536931762) checks still pass. Owner approval is recorded, but required protections cannot be verified: the legacy main-protection endpoint returned 401; the public rulesets endpoint returned an empty list. Neither mergeability nor that empty list proves protection. Keep merge/auto-merge blocked under [issue #96](https://github.com/drewhlly/Aerotech/issues/96).
- [PR #98](https://github.com/drewhlly/Aerotech/pull/98) already records the week of 30 November competitor review. Its unchanged head has [CI](https://github.com/drewhlly/Aerotech/actions/runs/46324236715) and [audit](https://github.com/drewhlly/Aerotech/actions/runs/46324236753) failures previously diagnosed as scheduler date-boundary and disposable face-schema baseline gaps. Relevant repairs exist in #95; do not duplicate repairs or weaken checks.
- Main's [CI](https://github.com/drewhlly/Aerotech/actions/runs/46403647229) and [latest scheduler](https://github.com/drewhlly/Aerotech/actions/runs/46473070522) succeeded. Scheduler success alone does not establish recipient delivery.
- Last available historical readiness report is dated 26 November. It is not a daily email-job delivery record; production acceptance remains unverified.

## Dependency majors

Read the exact main [manifest](https://github.com/drewhlly/Aerotech/blob/442395772d15e0ff824bbecdc9a7453305f6106f/package.json) and [lockfile](https://github.com/drewhlly/Aerotech/blob/442395772d15e0ff824bbecdc9a7453305f6106f/package-lock.json). Queried the official npm registry latest metadata for all 27 direct runtime/development packages; all queries returned metadata. This is a direct-dependency major comparison, not a transitive vulnerability scan or compatibility test.

| Package | Locked | Registry latest observed | Review outcome |
|---|---|---|---|
| TypeScript | 6.0.3 | 7.0.2 | Major upgrade candidate; separate compatibility proposal before any change |
| ESLint | 9.39.5 | 10.16.0 | Major upgrade candidate; review Next config/plugin compatibility and retain zero-warning gate |
| Next.js | 16.3.1 | 16.4.6 | Same major; no upgrade made |
| React | 19.2.8 | 19.3.1 | Same major; no upgrade made |
| pg | 8.23.1 | 8.23.1 | Same latest version observed |
| AWS Rekognition SDK | 3.1156.0 | 3.1181.0 | Same major; provider/auth changes require separate Tier 2 review |
| Node types | 26.2.0 | 26.6.11 | Review type/runtime alignment; manifest and Vercel select Node 24 |

Only TypeScript and ESLint differed in major among those 27 packages. A newer version is not evidence of a vulnerability or a recommendation to upgrade blindly. Do not introduce either major while the higher-priority verification/activation blockers remain unresolved. Any later proposal must preserve payroll, isolation, attendance and build/type/lint checks.

Primary metadata: [TypeScript](https://registry.npmjs.org/typescript/latest), [ESLint](https://registry.npmjs.org/eslint/latest), [Next.js](https://registry.npmjs.org/next/latest), [React](https://registry.npmjs.org/react/latest), [pg](https://registry.npmjs.org/pg/latest), [Rekognition SDK](https://registry.npmjs.org/@aws-sdk%2fclient-rekognition/latest), [Node types](https://registry.npmjs.org/@types%2fnode/latest). Values are a dated snapshot.

## Costs and capacity

Vercel project metadata confirmed the existing Aerotech project, its custom domains, Node 24.x and a READY latest preview. That metadata is not a billing or production-acceptance result.

The Vercel billing query for November in WAT (2026-10-31T23:00:00Z inclusive to 2026-11-30T23:00:00Z exclusive) returned `404 costs_not_found`, both with the known team slug and the confirmed project account ID. **Spend is unavailable, not zero.** No plan, invoice, savings or budget figure is asserted.

Actual November totals and December budgets for Vercel, Neon, Cloudflare/R2, AWS face matching, email and domains remain unverified. The [backup runbook](https://github.com/drewhlly/Aerotech/blob/442395772d15e0ff824bbecdc9a7453305f6106f/ops/backups/README.md) states no automatic deletion policy: retain this as a storage-growth/cost review item, not permission to delete archives or change retention. Preview capacity/quota acceptance also remains open. Next evidence needed: aggregate billing/usage and retention requirements through authorised metadata access. No paid service or resource was added.

## Backups and restore

The latest known [backup run 46393107850](https://github.com/drewhlly/Aerotech/actions/runs/46393107850) still fails the restore verification because the disposable target lacks vector. This is the previously recorded recurrence, not a new repair attempt. A failed restore does not establish a fresh recoverable backup, and it does not prove all historical backups are lost.

[Draft PR #97](https://github.com/drewhlly/Aerotech/pull/97) separates the proposed pgvector service image from activation. **Do not merge or dispatch it while the production-data hard stop applies.** The current [workflow](https://github.com/drewhlly/Aerotech/blob/442395772d15e0ff824bbecdc9a7453305f6106f/.github/workflows/backups.yml) has schedule, manual and backup-path push triggers; running it can read production.

Next acceptance must be a separately reviewed, entirely synthetic isolated restore with the required extension, table-count verification and encryption/decryption round trip. Runtime secrets, real archives and live database connectivity must be excluded. No such test was run in this review; RPO, RTO and current archive/key recoverability remain unverified. Never remove old encryption keys while corresponding archives require them.

## Access, rotation and reporting

- The [environment inventory](https://github.com/drewhlly/Aerotech/blob/442395772d15e0ff824bbecdc9a7453305f6106f/docs/environment-inventory.md) lists names/references only; template presence is not proof of live configuration.
- Repository administrator authentication, protection configuration, Actions permissions and repository report settings remain blocked/unverified under #96. Hosting access does not supply repository administrator access.
- Vercel metadata reports SSO protection for all except custom domains. This is hosting metadata, not proof of application authentication, role coverage or tenant isolation.
- Historical generated-credential rotation evidence is still outstanding. No credential was displayed, tested, rotated or revoked. No fresh full-history secret scan was performed; do not claim a clean repository.
- Review service-account membership, least-privilege scope, MFA/expiry and rotation records without retrieving secret values. Actual rotations and workflow/configuration changes are Tier 2 and need a concrete reviewed proposal with rollback. Preserve historical recovery keys.
- Main's approved report workflow is absent; report access is blocked, REPORTS_ENABLED is unverified and no email was sent. False must suppress routine email; only Critical alerts may override it through the approved repository job. No alternate mail endpoint is authorised.

## Compliance and data integrity

The existing [country compliance note](https://github.com/drewhlly/Aerotech/blob/442395772d15e0ff824bbecdc9a7453305f6106f/docs/payroll-country-compliance.md) explicitly describes payroll as a preview, not a fully compliant production system. It still contains a future payment-wallet statement that conflicts with the owner's no-fund-custody direction; record a separate Tier 2 documentation/product consistency review before changing protected payroll wording or behaviour.

No statutory rate, effective date, pension/tax eligibility or legal statement was changed or certified here. Independently reviewed annual/joiner/leaver/relief/top-band expected examples, effective-dated rules and accountant sign-off remain missing evidence. Any statutory proposal must cite current official primary sources and obtain accountant review under Tier 2. Privacy retention/export/deletion, access and incident-control acceptance are also unverified; no compliance registration or certification is claimed.

## Follow-up order and integration

1. Preserve checks; resolve the administrator/protection evidence blocker for approved #95 without bypassing it.
2. Keep #97 blocked; prepare synthetic recovery acceptance independently of production-reading jobs.
3. Obtain billing aggregates and rotation/access evidence; scope accountant-reviewed payroll and no-wallet consistency work as separate Tier 2 proposals.
4. After higher-priority failures, assess TypeScript/ESLint majors and Node type/runtime compatibility separately.

This review deliberately uses a new path so it does not overwrite the pending #95 operational registers or #98 benchmark research. Reconcile their documentation normally when integrating; do not claim absent main files are current. No functional changes or application tests were required/run for this documentation-only review. Rollback: revert this document through a normal checked PR. No auto-merge requested.

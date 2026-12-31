# Monthly engineering review — January 2027

Reviewed 1 January 2027 (Africa/Lagos), against main `2d2b447358079907c51f79949608d325fb195b9c`.
This records the monthly evidence review and unresolved acceptance items, not certification that controls pass. No January review was found in the current docs listing or open PRs. December's review remains proposed in [PR #99](https://github.com/drewhlly/Aerotech/pull/99).

## Repository, checks and authority

Main AGENTS.md, CLAUDE.md, docs/ISSUES.md, docs/ENVIRONMENT.md, docs/ROADMAP.md, docs/LAUNCH_READINESS.md, CHANGELOG.md and .github/workflows/daily-report.yml return 404. The merged engineering charter and repository reporting activation remain **unverified**. Existing [environment inventory](environment-inventory.md) is dated 18 November; template references do not prove live configuration. Do not overwrite pending operational registers from #95 or label absent files current.

[PR #95](https://github.com/drewhlly/Aerotech/pull/95) remains at `69e5f41de6cba69a1d744bf3f51baa946aac6b26`; its returned exact-head verify, payroll, face and journey checks pass. Owner approval does not supply administrator authentication. Main reports protected:false, enforcement off and no required contexts; rulesets are empty and protection access returns 403. Merge and auto-merge remain blocked under [#96](https://github.com/drewhlly/Aerotech/issues/96).

Latest returned main [CI](https://github.com/drewhlly/Aerotech/actions/runs/52934263486) and [scheduler](https://github.com/drewhlly/Aerotech/actions/runs/53021087437) succeeded. These do not establish production acceptance or recipient delivery. Returned failed Actions are unchanged historical runs, not a new production incident. [#107](https://github.com/drewhlly/Aerotech/issues/107) retains the preview provisioning evidence gap; no blind reruns or speculative code repairs were attempted. This week's competitor review is already proposed in [#111](https://github.com/drewhlly/Aerotech/pull/111).

## Dependency majors

The current [manifest](../package.json) declares Node >=24 <25, TypeScript ^6.0.3 and ESLint ^9.39.5. A targeted registry recheck observed [TypeScript latest](https://registry.npmjs.org/typescript/latest) 7.1.2; this is a major compatibility candidate, not vulnerability evidence. The [ESLint latest](https://registry.npmjs.org/eslint/latest) request was unavailable. December's observed ESLint 10 candidate is historical and must be refreshed before selecting a version.

This month's review is limited to manifest inventory and these targeted checks; it is not a complete fresh registry comparison of all 27 direct dependencies, lockfile audit or transitive vulnerability scan. Node types ^26.2.0 versus Node 24 runtime needs compatibility review. No package or lockfile changed. Any later major proposal must retain build, type, lint, payroll, isolation and attendance checks and supply compatibility evidence.

## Costs and capacity

The December WAT billing interval (2026-11-30T23:00:00Z inclusive to 2026-12-31T23:00:00Z exclusive) queried through the known Vercel team returned 404 costs_not_found. Spend is unavailable, not zero. December actuals and January budgets for Vercel, Neon, Cloudflare/R2, AWS, email and domains remain unverified. No invoice, saving or budget amount is asserted.

The backup runbook states no automatic deletion policy. Review aggregate usage and retention requirements when authorized billing metadata is available; this is not permission to delete archives, alter retention or add paid services. Preview resource capacity remains a provider-evidence blocker under #107.

## Backups and recovery

[PR #97](https://github.com/drewhlly/Aerotech/pull/97) was externally merged in December; the prior report's draft status is historical. Current [backup workflow](../.github/workflows/backups.yml) uses a pgvector PostgreSQL18 service and retains schedule/manual/backup-path push triggers. Its production-reading backup behavior remains outside this iteration's authorization.

[Latest returned backup run](https://github.com/drewhlly/Aerotech/actions/runs/52926404964) reports success in metadata only. No logs, artifacts, private bucket objects, archives, keys or database were accessed. Success metadata does not verify recovery-key availability, independently measured RPO/RTO or current restore acceptance. The [runbook](../ops/backups/README.md) requires preserving historical encryption keys while corresponding archives exist.

Next safe proposal: a separately reviewed, entirely synthetic isolated restore with required extensions, known table counts and encryption/decryption round trip, excluding live database access and runtime credentials. No restore or backup was dispatched.

## Access, rotation and reporting

Membership, least-privilege scope, MFA, credential expiry and rotation records remain unverified. Repository administration access is unavailable through the current integration. No credential values were retrieved, tested, rotated or revoked; no clean-history secret-scan claim is made. Actual rotation, workflow permissions and infrastructure changes are Tier2 and require a concrete reviewed proposal with rollback, including historical-key preservation.

The repository report workflow is absent and REPORTS_ENABLED is unverified. Email reporting is blocked; no email was sent. False must suppress routine email, with Critical alerts only through the approved repository job. The paused read-only Launch Readiness task was read without alteration; its latest available report is 26 November and is not proof of daily email delivery.

## Compliance and payroll integrity

The current [country compliance note](payroll-country-compliance.md) describes Nigeria payroll as a preview and still contains a future payment-wallet statement conflicting with the no-fund-custody instruction. Retain a separate Tier2 consistency review; no payroll behavior or protected wording changed here.

No statutory change, rate, eligibility, effective date, registration or certification is asserted. This review does not certify that no January legal changes exist. Any statutory implementation requires current official primary sources, accountant review, independently calculated examples and Tier2 approval. Annual/joiner/leaver relief and bracket examples, privacy retention/export/deletion and incident-control acceptance remain unverified. No production records or migrations were touched.

## Follow-up and rollback

1. Verify administrator/protection gates before any approved #95 merge; preserve checks.
2. Obtain provider rejection detail under #107; do not spend three blind repair attempts.
3. Prepare synthetic recovery acceptance and obtain aggregate cost/access/rotation evidence.
4. Refresh the complete dependency-major inventory before proposing upgrades; obtain accountant-reviewed statutory evidence before payroll changes.

Documentation-only, reversible proposal. Validation: reviewed evidence links, exact main/head references and limitations; no application tests run because no executable behavior changed. Rollback: revert this new document through a normal checked PR. No deployment, production data access, email, paid service, auto-merge or settings change is authorized by this review.

# Architecture Decision Records (ADRs)

Baseline ADRs defined in `docs/02_TRD.md` §13:

| ADR | Title | Status | Summary |
|---|---|---|---|
| **ADR-001** | Business logic in Postgres RPC | Accepted | Attendance validation, payroll calculation, finalization, advance recovery, and payments live in deterministic/transactional PostgreSQL functions (`private`/`api`), ensuring atomicity and zero calculation drift across dashboard, previews, finalization, and reports (DATA-01). |
| **ADR-002** | Write boundary via `SECURITY DEFINER` RPCs | Accepted | `authenticated` has no direct `INSERT`/`UPDATE`/`DELETE` grants on sensitive tables in `app`. All writes flow through `api.*` `SECURITY DEFINER` RPCs with `SET search_path = ''`, explicit `private.has_perm()` checks, input validation, and synchronous `private.write_audit()`. |
| **ADR-003** | Bearer-token SPA vs cookie sessions | Proposed (pending Owner confirmation per PRD F7) | Uses Supabase JS bearer tokens (not ambient cookies), making classic CSRF inapplicable. Mitigated via strict CSP in `vercel.json`, 1h JWT expiry, refresh token rotation, 30-min client idle re-auth, and ESLint ban on `dangerouslySetInnerHTML`. |
| **ADR-004** | Missing attendance represented as no row | Accepted | Unmarked days have no row in `app.attendance` so "missing" never conflates with "absent" (ATT-02). Explicit `absent` is a deliberate record; force-resolution writes `status='absent'` with `override_reason`. |
| **ADR-005** | Immutable finalized payroll revisions | Accepted | `app.payroll_item_revisions` becomes immutable via DB trigger once finalized. Post-finalization adjustments create revision `n + 1` via `api.reopen_payroll`, retaining prior revisions for comparison and audit. |
| **ADR-006** | Ledger-style reversals; no financial deletes | Accepted | Employees, attendance, advances, recoveries, payroll, and payments are never hard-deleted (`ON DELETE RESTRICT` + delete blockers). Corrections use reversal rows with `reverses_id` and mandatory reason. |
| **ADR-007** | Optimistic concurrency with `row_version` | Accepted | Mutable tables carry `row_version int NOT NULL DEFAULT 1`. Mutating RPCs check `expected_version` and raise `CONFLICT` with current server state instead of overwriting silently (ATT-05). |
| **ADR-008** | Component lines table for statutory deductions | Accepted | `app.payroll_item_lines` stores itemized `earning`, `deduction`, and `recovery` lines per revision so statutory deductions (PF/ESI/PT) can be added post-v1.0 without schema rewrites. |

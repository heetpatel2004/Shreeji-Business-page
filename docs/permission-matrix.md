# EMS Canonical Permission Matrix

Reconciles `docs/01_PRD.md` §2, `docs/02_TRD.md` §6.1–6.2, and `docs/03_MICROPHASES.md` Stage B–G.

## System Roles & Default Grants

| Module | Permission Key | Owner/Admin | HR/Attendance Operator | Payroll Approver | Viewer/Auditor | AAL2 Required |
|---|---|---|---|---|---|---|
| Employees | `employees.read` | Yes | Yes | Yes | Yes | No |
| Employees | `employees.write` | Yes | Yes | No | No | No |
| Employees | `employees.sensitive` | Yes | No (grantable) | No | No | No |
| Employees | `salary.view` | Yes | No (grantable) | Yes | No (grantable) | No |
| Calendar | `calendar.read` | Yes | Yes | Yes | Yes | No |
| Calendar | `calendar.manage` | Yes | Yes | No | No | No |
| Attendance | `attendance.read` | Yes | Yes | Yes | Yes | No |
| Attendance | `attendance.write` | Yes | Yes | No | No | No |
| Attendance | `attendance.override_holiday` | Yes | No (grantable) | Yes | No | No |
| Advances | `advances.read` | Yes | Yes | Yes | Yes | No |
| Advances | `advances.write` | Yes | Yes | No | No | No |
| Advances | `advances.approve` | Yes | No | Yes | No | No |
| Payroll | `payroll.read` | Yes | Yes | Yes | Yes | No |
| Payroll | `payroll.prepare` | Yes | Yes | No | No | No |
| Payroll | `payroll.approve` | Yes | No | Yes | No | **Yes** |
| Payments | `payment.record` | Yes | No (grantable) | No (grantable) | No | No |
| Reports | `reports.read` | Yes | Yes | Yes | Yes | No |
| Reports | `export.run` | Yes | No (grantable) | Yes | No (grantable) | **Yes** |
| Governance | `audit.view` | Yes | No | No | No (grantable) | **Yes** |
| Admin | `users.manage` | Yes | No | No | No | **Yes** |
| Admin | `settings.manage` | Yes | No | No | No | **Yes** |

## Enforcement Rules (AUTH-02, AUTH-03)

1. Effective permissions = `role_permissions(profiles.role_id) ∪ user_permissions(profiles.id)`, evaluated only when `profiles.is_active = true`.
2. Users whose effective permissions include any AAL2-required privilege (`payroll.approve`, `users.manage`, `audit.view`, `export.run`, `settings.manage`) must enroll TOTP MFA and verify AAL2 (`private.require_aal2()`).
3. Users can never modify their own `role_id` or `user_permissions` (enforced in RPC and DB trigger).
4. At least one active user with role `Owner/Admin` must always exist.

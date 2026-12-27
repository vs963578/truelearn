# StudiesCorner Payment Admin — Security Specification

## 1. Data Invariants
1. **Admin-Only PII & Financial Isolation**: All collections (`admins`, `packages`, `tutors`, `students`, `payments`, `refunds`, `auditLogs`, `settings`, `meta`) contain sensitive business or PII data (parent emails, phone numbers, transaction amounts, UTR/Razorpay references). Read and write access is strictly restricted to verified administrators (`request.auth != null && request.auth.token.email_verified == true && isAdmin()`).
2. **Bootstrapped Root Admin**: `vs963578.advs@gmail.com` (only when `request.auth.token.email_verified == true`) is recognized as the initial administrator. Additional admins require a document at `/admins/{uid}` created by an existing admin.
3. **Strict Schema Enforcement**: Every write calls an `isValid[Entity](data)` helper enforcing exact required keys (`hasAll`), allowed keys (`hasOnly`), primitive types, numeric non-negativity/bounds, enum values, regex patterns, and maximum string/array sizes.
4. **Path Variable Hardening**: Every single-document `get`, `create`, `update`, and `delete` rule validates `isValidId(docId)` (`^[a-zA-Z0-9_\\-]+$`, max 128 chars).
5. **Immutable Audit Trail**: `auditLogs` are append-only (`create` allowed for admins with matching `actorUid == request.auth.uid`; `update` and `delete` denied).
6. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` use Firestore `serverTimestamp()` and validate against `request.time`. `ownerId` and `createdAt` are immutable on update.
7. **Relational Integrity**: On payment `create`, `studentId` must exist in `/students/{studentId}`. On refund `create`, `paymentId` must exist in `/payments/{paymentId}`.
8. **Secure List Queries**: Every `allow list` rule enforces `isAdmin()` directly on the rule side rather than delegating filtering to the client.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Payment Read**: `GET /payments` without auth token -> `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: `GET /payments` with `email: "vs963578.advs@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED`.
3. **Non-Admin Authenticated User**: `GET /students` with verified non-admin Google account -> `PERMISSION_DENIED`.
4. **Self-Assigned Admin Escalation**: `CREATE /admins/{uid}` by non-admin setting `role: "super_admin"` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Payment Create**: `CREATE /payments/p1` with extra ghost field `isBypassed: true` -> `PERMISSION_DENIED` (`hasOnly` rejection).
6. **ID Poisoning Attack**: `CREATE /payments/{1500-char junk ID}` -> `PERMISSION_DENIED` (`isValidId` rejection).
7. **Negative Payment / Value Poisoning**: `UPDATE /payments/p1` with `amountPaid: -5000` or string `"1000"` -> `PERMISSION_DENIED`.
8. **Orphaned Payment Creation**: `CREATE /payments/p2` referencing non-existent `studentId: "ghost_student"` -> `PERMISSION_DENIED` (`exists()` check).
9. **Client Timestamp Forgery**: `CREATE /payments/p3` with backdated `createdAt` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
10. **Immutable Owner Tampering**: `UPDATE /payments/p1` changing `ownerId` to another UID -> `PERMISSION_DENIED`.
11. **Audit Log Deletion / Tampering**: `DELETE /auditLogs/log1` or `UPDATE /auditLogs/log1` even as admin -> `PERMISSION_DENIED`.
12. **Array Exhaustion on Student Subjects**: `CREATE /students/s1` with 25 elements in `subjects` array -> `PERMISSION_DENIED` (`.size() <= 10` check).

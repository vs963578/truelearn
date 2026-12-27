# Security Specification & Payload TDD

## 1. Data Invariants
1. Every customer record under `/users/{userId}/customers/{customerId}` must have `ownerId == request.auth.uid == userId`, verified email (`request.auth.token.email_verified == true`), and valid document IDs (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
2. `studentName`, `phone`, `salesRepresentative`, `classMode`, `packageType`, `startDate`, `billingMonth`, `packageAmount`, `cycleStatus`, and `installments` are mandatory on creation and update.
3. `createdAt` and `ownerId` are immutable after creation; `createdAt` must equal `request.time` on create and `updatedAt` must equal `request.time` on both create and update.
4. Once `cycleStatus` reaches `'discontinued'`, non-admin users cannot reactivate or modify the record; only `isAdmin()` can correct terminal state.
5. Every attachment under `/users/{userId}/customers/{customerId}/attachments/{attachmentId}` must reference an existing parent customer via `exists(...)` and enforce `dataUrl.size() <= 200000`.
6. No blanket `allow list` or `allow read`: every `list` rule validates `resource.data.ownerId == request.auth.uid || isAdmin()`.

## 2. Dirty Dozen Adversarial Payloads
1. **Unauthenticated Write**: `request.auth == null` -> `PERMISSION_DENIED`
2. **Unverified Email**: `request.auth.token.email_verified == false` -> `PERMISSION_DENIED`
3. **Cross-Tenant Read/Write**: `request.auth.uid == "userB"` reading/writing `/users/userA/customers/c1` -> `PERMISSION_DENIED`
4. **Identity Spoofing**: `ownerId: "userA"` while `request.auth.uid == "userB"` -> `PERMISSION_DENIED`
5. **Shadow / Ghost Field Injection**: Adding `isAdmin: true` or `extraField: "hack"` on create or update -> `PERMISSION_DENIED`
6. **ID Poisoning**: Document ID > 128 chars or containing invalid characters (`../evil`) -> `PERMISSION_DENIED`
7. **Timestamp Forgery**: Providing a client `Date` instead of `request.time` for `createdAt` or `updatedAt` -> `PERMISSION_DENIED`
8. **Immutable Field Mutation**: Attempting to change `ownerId` or `createdAt` during update -> `PERMISSION_DENIED`
9. **Terminal State Bypass**: Non-admin attempting to edit a customer whose `cycleStatus == "discontinued"` -> `PERMISSION_DENIED`
10. **Unbounded Array / Empty Installments**: `installments: []` or `installments.size() > 12` -> `PERMISSION_DENIED`
11. **Oversized String / DoW Attack**: `notes` > 1000 chars or `dataUrl` > 200000 chars -> `PERMISSION_DENIED`
12. **Orphaned Attachment**: Creating an attachment under a nonexistent `customerId` -> `PERMISSION_DENIED`

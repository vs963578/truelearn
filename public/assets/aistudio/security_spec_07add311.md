# Security Specification: Student Payment Dashboard

## 1. Data Invariants
1. All student records (containing names and phone numbers/PII), payment records, and discontinuation records live strictly under `/users/{userId}/...`.
2. Only the authenticated, email-verified user whose `request.auth.uid == userId` may read, list, create, update, or delete records under their own `/users/{userId}` path.
3. Every document's `ownerId` must equal both `request.auth.uid` and the path `{userId}`, and `ownerId` is immutable after creation.
4. For `payments` and `discontinuations`, `month` (1–12), `year` (2000–2100), and `studentId` are immutable after creation, and the document ID must be a valid ID matching `^[a-zA-Z0-9_-]+$`.
5. `createdAt` and `updatedAt` must strictly equal `request.time` on create; `updatedAt` must equal `request.time` and `createdAt` must stay unchanged on update.
6. No extra ("shadow") fields are permitted on create or update.

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-user read**: Authenticated user `userB` requests `get /users/userA/payments/2026_12_5440` -> DENIED.
2. **Unverified email write**: User `userA` with `email_verified: false` attempts to create a payment record -> DENIED.
3. **Owner spoofing**: User `userA` writes to `/users/userA/payments/2026_12_5440` with `ownerId: "userB"` -> DENIED.
4. **Shadow field injection**: User `userA` creates a payment with extra field `isAdmin: true` -> DENIED.
5. **Path ID poisoning**: User `userA` creates `/users/userA/payments/bad$$id_1500chars...` -> DENIED.
6. **Out-of-range month**: User `userA` creates a payment with `month: 13` -> DENIED.
7. **Negative amount**: User `userA` creates a payment with `amount: -500` -> DENIED.
8. **Invalid paymentDate format**: User `userA` writes `paymentDate: "12/25/2026"` instead of `YYYY-MM-DD` -> DENIED.
9. **Immutable field tampering**: User `userA` updates a payment attempting to change `month`, `year`, `studentId`, or `ownerId` -> DENIED.
10. **Forged timestamp**: User `userA` creates a record with `createdAt: Timestamp(2020-01-01)` instead of `request.time` -> DENIED.
11. **Oversized note payload**: User `userA` writes a 10,000-char `note` string -> DENIED.
12. **Blanket cross-user list**: User `userB` queries `list /users/userA/discontinuations` -> DENIED.

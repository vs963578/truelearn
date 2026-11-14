# TrueLearn + Leads CRM Security Specification

## 1. Data Invariants
1. A public website visitor can submit a `Lead` document (`create`), but cannot read, list, update, or delete any `Lead` document containing PII (`email`, `phone`, `fullName`).
2. Publicly created leads must start in `status == "New"`, have empty `assignedCounselor` and `crmNotes`, pass strict type/length/regex bounds, and use server-verified `request.time` for `createdAt` and `updatedAt`.
3. Only verified CRM admins (`email_verified == true` and either the bootstrapped admin `vs963578.advs@gmail.com` or an existing `/admins/{uid}` document) can read, list, update, or delete leads, lead activities, and CRM settings.
4. `LeadActivity` documents cannot exist without a valid parent `Lead` document (`exists(...)`).
5. Immutable fields (`createdAt`, `leadId`) cannot be altered after creation.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `list` on `/leads` -> DENIED (PII protection).
2. Unauthenticated `get` on `/leads/{leadId}` -> DENIED (PII protection).
3. Signed-in non-admin user (`email_verified: true`) reading `/leads` -> DENIED.
4. Admin email match with `email_verified: false` reading `/leads` -> DENIED (Email Spoofing Guard).
5. Public `create` on `/leads/{leadId}` with `status: "Enrolled"` -> DENIED (State Shortcutting).
6. Public `create` on `/leads/{leadId}` with shadow field `isVerified: true` -> DENIED (Shadow Update / `hasOnly`).
7. Public `create` on `/leads/{leadId}` with 2KB `fullName` or invalid `leadId` -> DENIED (Resource Poisoning).
8. Public `create` on `/leads/{leadId}` with forged client `createdAt` (`!= request.time`) -> DENIED (Temporal Integrity).
9. Public `create` on `/leads/{leadId}` with non-empty `crmNotes` -> DENIED (System/CRM field injection).
10. Admin `update` on `/leads/{leadId}` modifying `createdAt` -> DENIED (Immortal Field Rule).
11. Admin `create` on `/leads/{nonExistentId}/activities/{actId}` -> DENIED (Master Gate parent `exists()`).
12. Non-admin `create` on `/admins/{uid}` to escalate privileges -> DENIED (Self-Assigned Role Prevention).

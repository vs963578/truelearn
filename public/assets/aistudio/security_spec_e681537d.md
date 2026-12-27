# Security Specification — Class Intelligence Firestore Rules

## 1. Data Invariants
1. **Strict Admin-Only Provisioning**: Only the verified runtime Admin (`vs963578.advs@gmail.com` with `email_verified == true`) can create, reassign, pause, or change subscription plans (`starter` | `growth` | `pro`) on `/student_dashboards/{dashboardId}` records.
2. **PII & Parent Isolation**: Every `/student_dashboards/{dashboardId}` contains `parentEmail`. Read (`get` / `list`) access is strictly limited to the verified Admin OR a verified Google-authenticated parent whose `request.auth.token.email == resource.data.parentEmail`.
3. **Self-Service Personal Data Deletion**: A verified parent may `delete` ONLY their own `/student_dashboards/{dashboardId}` record (`existing().parentEmail == request.auth.token.email`) and their own `/homework/{homeworkId}` records (`existing().submittedByUid == request.auth.uid` or belonging to their assigned dashboard). Cross-parent deletion is strictly denied.
4. **Immutable Ownership & Timestamps**: `ownerAdminUid` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Master Gate on Homework Subcollection**: Homework documents under `/student_dashboards/{dashboardId}/homework/{homeworkId}` verify via `get()` that the parent dashboard exists and the caller is either the Admin or the assigned parent (and only on an `active` dashboard with `growth` or `pro` plan).
6. **No Blanket List or Ghost Fields**: Every `create` validates exact `hasAll` and `hasOnly` keys, string `.size()` bounds, `sessions.size() <= 50`, and `isValidId()`.

## 2. The "Dirty Dozen" (+ Self-Service Deletion) Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read**: Anonymous client attempts `get /student_dashboards/dash-aarav` -> Denied (`isSignedIn()` fails).
2. **Unverified Email Spoof**: User with `email: "vs963578.advs@gmail.com"` and `email_verified: false` attempts write -> Denied (`email_verified == true` required).
3. **Cross-Parent PII Read**: Parent B (`parentB@example.com`) attempts `get /student_dashboards/dash-aarav` where `parentEmail == "parentA@example.com"` -> Denied.
4. **Cross-Parent List Scraping**: Parent B runs `list /student_dashboards` without matching `parentEmail` -> Denied by `allow list` check on `resource.data.parentEmail`.
5. **Self-Upgrade Plan Attack**: Assigned Parent attempts `update` changing `planId` from `"starter"` to `"pro"` -> Denied (only Admin can update `/student_dashboards`).
6. **Parent Creating Dashboard**: Non-admin user attempts `create /student_dashboards/hack-1` setting `ownerAdminUid` to own UID -> Denied (`isAdmin()` required).
7. **Shadow / Ghost Field Injection**: Admin or malicious caller includes `{ ..., isVerifiedSuperuser: true }` on create -> Denied (`keys().hasOnly(...)`).
8. **ID Poisoning**: Caller attempts `create /student_dashboards/invalid$id*with>spaces` -> Denied (`isValidId` regex fails).
9. **Oversized String Denial-of-Wallet**: Payload sends a 2,000-character `studentName` -> Denied (`studentName.size() <= 100`).
10. **Forged Timestamp**: Payload passes a client timestamp `createdAt != request.time` -> Denied.
11. **Starter-Plan Homework Bypass**: Assigned parent on `"starter"` plan attempts `create /student_dashboards/{id}/homework/hw1` -> Denied (Master Gate enforces `growth` or `pro` plan).
12. **Unbounded Array Injection**: Payload sends `sessions` array with > 50 items -> Denied (`data.sessions.size() <= 50`).
13. **Cross-Parent Data Deletion**: Parent B (`parentB@example.com`) attempts `delete /student_dashboards/dash-aarav` where `parentEmail == "parentA@example.com"` -> Denied (`existing().parentEmail == request.auth.token.email` fails).

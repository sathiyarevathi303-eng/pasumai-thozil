# Security Specification — Pasumai Thozhil Firestore Rules

## Data Invariants
1. **Identity & Ownership**: Every private record (`users`, `farms`, `fields`, `crops`, `farmActivities`, `diagnoses`, `soilReports`, `expenses`, `diaryEntries`, `notifications`, `consultations`) strictly requires `ownerId == request.auth.uid` (or `uid == request.auth.uid` on `users/{userId}`).
2. **PII Isolation**: Email and phone live exclusively in `users/{userId}` with `get`/`list` restricted to `isOwner(userId) || isAdmin()`. Public `communityPosts` never contain emails, phone numbers, or addresses.
3. **No Self-Assigned Roles**: Users cannot create or update `admins/{uid}` or set `role`/`isAdmin` fields on their profile.
4. **Parent Verification**: Creating a `FieldPlot` requires `exists(/databases/$(database)/documents/farms/$(incoming().farmId))` and verifying that the parent farm belongs to `request.auth.uid`. Creating a community comment verifies that the parent `communityPosts/{postId}` exists.
5. **Temporal Integrity**: `createdAt == request.time` on creation; immutable on update; `updatedAt == request.time` on updates.
6. **Terminal State Locking**: Once a `ConsultationRequest` reaches `status == 'closed'`, non-admins cannot modify it.
7. **Strict Validation**: Every write passes a standalone `isValid[Entity](incoming())` helper enforcing `hasAll` + `hasOnly` on create, `.size()` bounds on every string and array, numeric range limits, and `isValidId()` on single-doc paths.
8. **Secure List Queries**: Every private `allow list` explicitly evaluates `resource.data.ownerId == request.auth.uid || isAdmin()`.

## The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow Admin Flag on Signup**: `POST /users/u1` with `{ ..., "isAdmin": true, "role": "admin" }`.
2. **Cross-User Profile Read (PII Leak)**: User `u2` calling `GET /users/u1`.
3. **Spoofed OwnerId on Farm Create**: User `u2` calling `POST /farms/f1` with `{ "ownerId": "u1", "name": "Stolen", ... }`.
4. **Orphan Field Without Valid Farm**: User `u1` calling `POST /fields/fl1` with `{ "farmId": "nonexistent_farm", ... }`.
5. **Unbounded String / Resource Poisoning**: Creating a `diaryEntries` doc with `content` length > 2000 chars or document ID > 128 chars.
6. **Client-Spoofed Timestamp**: Creating a `crops` doc with `createdAt: "2020-01-01T00:00:00Z"` instead of server timestamp.
7. **Unverified Admin Email Spoof**: User with `email: "sathiyarevathi303@gmail.com"` and `email_verified: false` reading `users`.
8. **Blanket Unscoped List Query**: User `u2` listing `/expenses` without `where('ownerId', '==', 'u2')`.
9. **Unauthorized Community Post Deletion**: User `u2` deleting `communityPosts/p1` authored by `u1`.
10. **Ghost Field Shadow Update**: User `u1` updating `communityPosts/p1` with `{ "hiddenByAdmin": false, "ghostFlag": true }`.
11. **Value Poisoning on Update**: User `u1` updating `expenses/e1` with `{ "amountINR": -9999999 }` or string type.
12. **Terminal State Bypass**: User `u1` updating `consultations/c1` after `status == 'closed'` to reopen it or inject fake `response`.

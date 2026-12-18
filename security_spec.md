# Security Specification — CoreSudo Labs Firestore

## 1. Data Invariants
1. **Default Deny**: Every unmatched path rejects all reads and writes.
2. **Public Submission, Admin-Only Access**:
   - Anonymous/public visitors may only `create` valid documents in `/internshipApplications/{applicationId}`, `/internshipApplications/{applicationId}/files/cv`, and `/serviceInquiries/{inquiryId}`.
   - Public visitors and non-admin authenticated users may NEVER `get`, `list`, `update`, or `delete` any document in `/internshipApplications`, `/files`, or `/serviceInquiries` (strict PII isolation).
3. **Verified Admin Identity**:
   - `isAdmin()` requires `request.auth != null` AND either `(request.auth.token.email_verified == true && request.auth.token.email == 'coresudolabs@gmail.com')` OR existence of `/admins/$(request.auth.uid)`.
   - Client SDK writes to `/admins/{uid}` are completely forbidden to prevent privilege escalation.
4. **Atomicity & Orphan Prevention**:
   - A CV document at `/internshipApplications/{applicationId}/files/cv` can only be created if `fileId == 'cv'` and the parent application document exists after the batch (`existsAfter`).
   - If `hasCvFile == true` on `/internshipApplications/{applicationId}`, the matching `/files/cv` document must exist after the batch (`existsAfter`).
5. **Initial State & Immutability**:
   - On `create`, `status` must equal `'new'`, `adminNotes` must equal `''`, and `createdAt == request.time && updatedAt == request.time`.
   - On `update` (admin only), only `['status', 'adminNotes', 'updatedAt']` may change, `createdAt` and all applicant fields are immutable, and `updatedAt == request.time`.
6. **Size & Type Hardening**:
   - Every document ID path variable is validated with `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).
   - Every string field enforces strict `.size()` bounds and enum/regex checks.
   - CV data URLs are strictly bounded to `<= 920000` chars (`<= 650 KB` binary).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection** on internship create: adding `"isAccepted": true` or `"role": "admin"` → rejected by `hasOnly(...)`.
2. **Email Spoofing** as admin: `email: "coresudolabs@gmail.com"` with `email_verified: false` → rejected by `email_verified == true`.
3. **Non-Admin PII Read**: signed-in user `other@example.com` attempts `get` on `/internshipApplications/{id}` → rejected by `isAdmin()`.
4. **Unscoped List Scraping**: unauthenticated or non-admin attempts `list` on `/serviceInquiries` or `/internshipApplications` → rejected by `isAdmin()`.
5. **State Shortcutting on Create**: applicant creates internship with `status: "accepted"` → rejected by `incoming().status == 'new'`.
6. **Admin Notes Injection on Create**: applicant creates inquiry with `adminNotes: "Approved"` → rejected by `incoming().adminNotes == ''`.
7. **Timestamp Forgery**: applicant creates with client timestamp instead of `request.time` → rejected by `createdAt == request.time && updatedAt == request.time`.
8. **ID Poisoning**: creating doc with a 200-char or special-character ID → rejected by `isValidId(id)`.
9. **Value Poisoning on Update**: admin updates `status: "super_approved"` or `adminNotes` with 5,000 chars → rejected by `isValidInternshipApplication()` / `isValidServiceInquiry()`.
10. **Immutable Field Tampering**: update tries to modify `email`, `fullName`, or `createdAt` → rejected by `affectedKeys().hasOnly(['status', 'adminNotes', 'updatedAt'])`.
11. **Orphaned CV Blob**: attacker creates `/internshipApplications/fake123/files/cv` without creating the parent application → rejected by `existsAfter(...)`.
12. **Self-Assigned Admin**: signed-in attacker writes `/admins/{theirUid}` → rejected by `allow write: if false;`.

# CGC FINDHUB Security Specification

## 1. Data Invariants
1. **Zero-PII Public Listings**: Documents in `/items/{itemId}` contain only public item metadata (`itemId`, `type`, `itemName`, `category`, `brand`, `colour`, `description`, `imageUrl`, `location`, `eventDate`, `collectionOption`, `collectionPointLabel`, `status`, `createdAt`, `updatedAt`) and never expose mobile numbers, emails, or confidential notes.
2. **Atomic Split Private Reporting**: Reporter and finder contact details (`reporterName`, `reporterMobile`, `reporterEmail`, `collectionLocationDetails`, `privateDescription`) are isolated in `/privateReports/{reportId}` and may only be created atomically alongside a valid `/items/{itemDocId}` document via `existsAfter`. Only verified allowlisted administrators can read, update, or delete `/privateReports`.
3. **Strict Two-Account Admin Allowlist**: Only Firebase Auth accounts with `email_verified == true` and `token.email` matching `afrah.abdulwahab15@gmail.com` or `shadain044714@gmail.com` satisfy `isAdmin()`. No student panel, self-assigned admin role, or `users` collection exists.
4. **Claim Isolation & Handover Separation**: Public visitors can create `/claims/{claimId}` only when referencing an existing non-returned `/items/{itemDocId}`, starting strictly at `status == 'Pending'` with `handoverConfirmed == false`, `adminRemarks == ''`, and `reviewedBy == ''`. Only verified administrators can read claims, update claim verification state, or confirm physical handover (`handoverConfirmed == true` + `status == 'Completed'`).
5. **Temporal & Structural Integrity**: Every document enforces `keys().hasAll(...)` and `keys().hasOnly(...)`, strict string length bounds, ID regex validation (`^[a-zA-Z0-9_\-]+$`), and server timestamp checks (`createdAt == request.time`, `updatedAt == request.time`).

## 2. The "Dirty Dozen" Attack Payloads
1. **Public Read of Private Contacts**: Unauthenticated or non-allowlisted user calls `get`/`list` on `/privateReports` -> MUST BE DENIED.
2. **Public Read of Ownership Claims**: Unauthenticated or non-allowlisted user calls `get`/`list` on `/claims` -> MUST BE DENIED.
3. **Unauthorized Admin Email Spoofing**: Signed-in Google user with a different email (or unverified email) attempts admin read/update -> MUST BE DENIED.
4. **Shadow Field Injection on Item Create**: Public caller submits `/items/item1` with extra `isAdmin: true` or `reporterMobile` field -> MUST BE DENIED via `hasOnly`.
5. **Public Tampering on Existing Item**: Public caller attempts `update` or `delete` on `/items/item1` -> MUST BE DENIED (admin-only).
6. **Pre-Approved Claim Injection**: Public caller submits `/claims/clm1` with `status: 'Approved'` or `'Completed'` -> MUST BE DENIED.
7. **Auto-Handover Bypass on Claim Create**: Public caller submits `/claims/clm1` with `handoverConfirmed: true` -> MUST BE DENIED.
8. **Claim Against Non-Existent or Returned Item**: Public caller submits `/claims/clm1` pointing to missing item or an item already marked `'Returned'` -> MUST BE DENIED.
9. **Orphan Private Report**: Public caller creates `/privateReports/pr1` without an atomic `/items/{itemDocId}` write -> MUST BE DENIED via `existsAfter`.
10. **Completed Claim Without Handover Confirmation**: Admin or attacker attempts to set claim `status: 'Completed'` while `handoverConfirmed: false` -> MUST BE DENIED.
11. **Oversized ID / String Poisoning**: Caller submits a 150-char document ID or invalid characters -> MUST BE DENIED via `isValidId`.
12. **Client Timestamp Forgery**: Caller submits custom past/future timestamps for `createdAt`/`updatedAt` instead of `request.time` -> MUST BE DENIED.

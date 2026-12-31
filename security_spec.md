# Evonix Technologies Firestore Security Spec

## 1. Data Invariants
1. **Quote Requests (`/quote_requests/{quoteId}`)**: Public visitors may only `create` a strictly validated document with initial `status == 'new'`, `createdAt == request.time`, `updatedAt == request.time`, and matching `referenceId == quoteId`. Public `get`, `list`, `update`, and `delete` are forbidden to protect customer PII. Only verified admins may manage records.
2. **Trial Requests (`/trial_requests/{trialId}`)**: Same zero-trust drop-box invariants as quote requests, enforcing `status == 'new'` on creation and strict field lengths.
3. **Repair Tickets (`/repair_tickets/{ticketId}`)**: Split-collection PII isolation. The parent document contains only non-PII technical status fields (`deviceModel`, `status`, `benchCurrent`, `voltageRails`, `warranty`, `technicianNotes`). Exact-ID `get` is allowed so customers can track their device; `list` is forbidden to the public to prevent ticket enumeration.
4. **Repair Private Contact (`/repair_tickets/{ticketId}/private/contact`)**: Contains customer name, phone, area, and issue description. Public may only `create` once when the parent ticket is created (verified via `existsAfter`); only verified admins may read or delete.
5. **Admin Verification**: Requires `request.auth != null && request.auth.token.email_verified == true` and either verified bootstrap email `evonixtec@gmail.com` or membership in `/admins/{uid}`.

## 2. Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Shadow Field Injection** on `/quote_requests`: extra key `isAdmin: true` -> rejected by `hasOnly`.
2. **Pre-Closed Status Spoofing** on `/quote_requests`: create with `status: 'won'` -> rejected (`status == 'new'`).
3. **Client Timestamp Spoofing** on `/quote_requests`: `createdAt` set to past date instead of `request.time` -> rejected.
4. **Oversized String Bomb (Denial of Wallet)** on `/quote_requests`: `details` > 1200 chars -> rejected.
5. **ID Poisoning** on `/quote_requests`: doc ID containing spaces or > 128 chars -> rejected by `isValidId`.
6. **Public PII Scrape (List)** on `/quote_requests`: unauthenticated `list` -> rejected (`isAdmin()`).
7. **Unverified Admin Email Spoof** on `/quote_requests`: `email: 'evonixtec@gmail.com'`, `email_verified: false` -> rejected.
8. **Public Trial Enumeration** on `/trial_requests`: non-admin `get`/`list` -> rejected.
9. **Public Repair Ticket Scraping** on `/repair_tickets`: unauthenticated `list` -> rejected.
10. **PII Leak via Repair Contact Subcollection**: unauthenticated `get` on `/repair_tickets/EVX-1/private/contact` -> rejected.
11. **Orphaned Repair Contact**: create `/repair_tickets/ORPHAN/private/contact` without creating `/repair_tickets/ORPHAN` -> rejected by `existsAfter`.
12. **Immutable Field Tampering**: admin update changing `createdAt` or `ticketId` -> rejected by immutability check.

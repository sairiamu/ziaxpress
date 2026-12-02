# SPEC 02 — Seller Application and Manual Verification
**Status:** DRAFT · **Phase:** 3 · **Blocked by:** Q-004, Q-012 · **Decision:** D-028

## Purpose
Let a customer become a seller quickly, build their store while waiting, and be approved through a manual human check by a platform admin.

## Agreed model (D-028, D-013)
1. User registers and receives a verification email.
2. After the email is verified, the user can choose "Start selling", create their store, and list products (drafts).
3. An admin reviews the seller manually (human verification) and approves or rejects.
4. Publishing products and receiving orders require approval.
5. **No TIN, bank statements, ID documents, or other business documents are collected in the MVP.**

## Application states [PROPOSED]
`draft → submitted → in_review → approved | rejected | needs_info`; `needs_info → submitted`; `approved → suspended → approved`; `rejected → new application` (rules Q-004).

## Requirements
- R-01 [AGREED] Only signed-in users with a verified email can start a seller application.
- R-02 [AGREED] Applicants can create a store and draft products immediately after email verification. Drafts and the store are never public before approval.
- R-03 [AGREED] Pending or rejected status never restricts customer features.
- R-04 [PROPOSED] Minimal application fields: full name, phone/WhatsApp number (E.164), region and city/district, what they sell (short description), optional social media or website links, acceptance of seller terms. Nothing more is collected without a new decision.
- R-05 [PROPOSED] Submitting the short "Start selling" form places the application in the admin review queue; the seller does not have to wait to begin building their store.
- R-06 [PROPOSED] Reviewer checklist (admin UI): phone number reached by call/WhatsApp and matches applicant; store and draft listings look genuine and are not prohibited items; social links, if given, look consistent; notes recorded.
- R-07 [PROPOSED] Admins can approve, reject (reason required), or request more info (message required). Each decision writes an audit log entry and queues an email.
- R-08 [PROPOSED] A reviewer cannot review their own application.
- R-09 [PROPOSED] Suspension (reason required): store hidden, products unpublished, no new orders; existing-order handling per Q-012.
- R-10 [PROPOSED] Applicants see status and the reviewer's message, never internal notes.
- R-11 [PROPOSED, P-107] New-seller trust safeguards: report-seller action for buyers, fast suspend for admins, and an initial cap on orders or order value until a few orders are completed. Numbers are OPEN.
- R-12 [PROPOSED] The "Verified" label means ZiaXpress manually reviewed the seller. UI and legal copy must not imply the platform holds funds or guarantees payment or delivery (legal review, Q-017).

## Security
Only the applicant and admins can read an application. Reviewer notes are admin-only. Status changes happen only through a server-side function that validates the transition and caller role. The seller phone number is personal data: visible to admins and, for orders, to the buyer only as the store contact number the seller chose to publish.

## Edge cases
Applicant edits after submission (lock while `in_review`) · duplicate applications (one active per user) · same phone number on several applicants (flag to reviewer) · applicant unreachable (needs_info with deadline) · applicant deletes account mid-review.

## Acceptance criteria
- [ ] Unverified-email users cannot start an application.
- [ ] Applicant can create a store and drafts, but cannot publish before approval (server and RLS tests).
- [ ] Illegal transitions are rejected (e.g. `rejected → approved` directly).
- [ ] Every decision has an audit row with actor, time, reason.
- [ ] Duplicate phone numbers across applicants are flagged in the review queue.

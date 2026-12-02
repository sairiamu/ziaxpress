# SPEC 12 — Media
**Status:** DRAFT · **Phase:** 4

## Requirements
- R-01 [AGREED, D-019] Public media (product, store logo/banner, category images) uploaded to Cloudinary using **server-signed** uploads. No unsigned preset in the browser.
- R-02 [PROPOSED] Server issues a signature only to an authorised seller for their own folder (`stores/{store_id}/…`), with enforced max size (e.g. 5 MB), allowed formats (jpeg, png, webp), and an upload preset restricting transformations.
- R-03 [PROPOSED] Max 8 images per product; first image is primary; reorderable.
- R-04 [PROPOSED] Store only Cloudinary `public_id` and metadata in the database; build delivery URLs through one helper using automatic format/quality (`f_auto,q_auto`) and responsive widths.
- R-05 [PROPOSED, P-101] Private files (payment evidence, and any verification documents if collected in future) are **not** in public Cloudinary delivery; use private Supabase Storage with signed URLs.
- R-06 [PROPOSED] Deleting a product or store schedules media cleanup; orphaned uploads are reaped by a job.
- R-07 [PROPOSED] Alt text per image (optional for seller, auto-fallback to product title).
- R-08 [PROPOSED] Basic content safety: size/type validation server-side after upload via Cloudinary notification/verify; moderation tooling later.

## Acceptance criteria
- [ ] Unauthorised users cannot obtain upload signatures.
- [ ] Oversize or wrong-type files are rejected.
- [ ] Private documents are unreachable via public URL.

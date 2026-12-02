# Project Overview

**Product:** ZiaXpress · **Market:** Tanzania (initial) · **Type:** Hybrid multi-vendor marketplace · **Repo:** fresh start (D-001)
**Last updated:** 2026-12-02

## Vision
Make it simple for people in Tanzania to discover products, buy from trusted independent sellers, and start selling online through one accessible marketplace.

## What we are building
Users create an account and can start selling from the same account. Three surfaces in one Next.js application:
1. **Public marketplace and customer experience:** browsing, search, product and store pages, cart, checkout, order tracking.
2. **Account dashboard:** customer features by default; seller tools (store, products, inventory, orders, payment verification, stats) unlock with seller capability.
3. **Platform Admin panel:** separate layout and navigation, with its own authorization; oversight of sellers, orders, payments, catalogue, and operations.

## Business model at launch
- Hybrid marketplace: curated launch categories, architecture open to any category.
- Individual sellers only.
- **Manual mobile-money payments** paid directly to the seller and verified by the seller. No wallet, escrow, payouts, or commission settlement.
- Commercial model (fees/commissions): OPEN.

## Stack (AGREED, D-006)
Next.js (App Router) full-stack on Vercel · TypeScript strict · Supabase (Postgres, Auth with Google, RLS, private Storage) · Cloudinary (public media) · Resend (email). Modular monolith; no microservices.

## Brand (AGREED, D-009)
Orange and white identity. The UI is mostly white, milk, and charcoal with in-between neutrals; orange is an accent for actions and highlights.

## Non-negotiable qualities
Trustworthy checkout and payment records · strict seller isolation · auditable state changes · mobile-first performance on Tanzanian networks · shareable public links with correct previews · bilingual (English/Swahili).

## How we work
Founder = product owner and design source. Claude = co-founder/engineer: decides with the founder, converts uploaded designs and specs into coding-agent prompts. Coding agent = implements and reports honestly. See `PROCESS/`.

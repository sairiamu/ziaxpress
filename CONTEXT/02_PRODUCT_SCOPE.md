# Product Scope

## MVP — in
Registration/sign-in (email + Google) · profile and account settings · product discovery, search, categories · public product and store pages · seller application, verification, admin approval · store creation and public storefront · product, variant, and inventory management · cart and one-seller checkout · orders and seller order management · manual mobile-money payment submission and seller verification · customer order and payment history · essential admin tools · shareable links with previews and SEO · Resend notifications · English and Swahili UI · responsive design.

## Explicitly not MVP
Business/company sellers · multi-seller checkout · automated payment provider (AzamPay pending, no response yet) · wallet, payouts, escrow, commission settlement · native mobile apps · microservices · advertising/paid campaigns · affiliate programs · international operations · multiple staff per store.

## Principles
1. Product decisions before schema. 2. Security by design. 3. One identity, many capabilities. 4. Seller isolation. 5. Explicit, audited state transitions. 6. Reliable before impressive. 7. Build for launch, leave room for growth. 8. No invented completion.

## MVP success criteria (to be refined)
- A new user can become an approved seller and publish a product end to end.
- A customer can complete a one-seller checkout, submit payment details, and see accurate status.
- A seller can verify or reject a payment and move the order forward.
- No seller can access another seller's data (proven by tests).
- Every sensitive transition is audited.
- Public product/store links render correct previews on WhatsApp/Facebook/X.

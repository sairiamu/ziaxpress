# Tanzania Market Context (assumptions to validate)

These are working assumptions, not verified facts. Validate with founder knowledge and local advice.

- **Mobile-first:** most users browse on mid-range Android phones on variable mobile data. Optimise image sizes, avoid heavy JS, keep pages light.
- **Currency:** TZS, no decimals in practice. Display format e.g. `TSh 25,000`.
- **Phones:** Tanzanian numbers use country code +255. Normalise to E.164 on input; validate format server-side.
- **Mobile money:** widely used (major networks include Vodacom M-Pesa, Airtel Money, and others; brand names change, confirm the current list). Transactions have network-issued reference IDs; formats differ by network. Sellers check their own transaction history.
- **WhatsApp** is the dominant messaging channel for buyer-seller contact. Product/store sharing and seller chat should lean on it.
- **Languages:** Swahili and English. UI is bilingual; seller content is not auto-translated in MVP.
- **Addresses:** formal street addressing is inconsistent. Delivery details likely need region/district/ward plus a free-text landmark and contact phone. Final model: Q-011.
- **Trust:** buyers worry about fake sellers and non-delivery. Seller verification, clear payment status, and transparent order history are core product value.
- **Connectivity:** expect intermittent connections. Make forms resilient (preserve input on failure, idempotent submissions).
- **Data protection and consumer law:** Tanzania has personal-data-protection legislation and consumer rules that may apply to collecting ID documents and payment details. Obtain local legal advice before launch (Q-017).

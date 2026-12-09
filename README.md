# Athlete Nutrition Rohtak — Blue Storefront Redesign

## Open locally
Open `index.html` in a browser. Open `admin.html` to inspect the admin preview. No build tools or package installation are required.

## Business details included
- Business name: Athlete Nutrition Rohtak
- Google Maps listing address: Sheela Cinema, near / opposite SPES Hospital, Rohtak, Haryana 124001, India
- Public listing phone: +91 80598 48228
- Instagram: https://www.instagram.com/athletenutritionrohtak/
- Google Maps: https://maps.app.goo.gl/b1dFveHnBLrboR4C9

The storefront sign and Instagram bio show 8059848228. Confirm that it is also the correct WhatsApp business number before enabling WhatsApp actions in `config.js`.

## Working prototype interactions
- Responsive storefront and product category filtering.
- Add/remove items and adjust cart quantities.
- Checkout form with prepaid-online or COD preference.
- Demo order records stored in browser localStorage.
- Admin overview, order status changes, shipment/courier/AWB fields, enquiry list and CSV export.
- Contact form and Instagram / Google Maps links.

## Explicitly simulated — not production integrations
- The prepaid option does NOT process a real payment. No gateway keys, server, signature verification, webhooks, refunds or settlement are connected.
- COD selection is only recorded as a preference. It does not book a courier or verify a COD order.
- Tracking fields are manually editable demo fields. No courier API or live shipment updates are connected.
- Admin data is local to this browser, not secure, not multi-user, and not backed up.
- Instagram DMs and WhatsApp chats are not automatically imported. Official integrations require Meta permissions, business setup, webhooks and a secure backend.
- Product names and prices are illustrative. Replace them with verified SKUs, variants, prices, images, descriptions and stock.
- Product pack art is CSS illustration, not actual product packaging or brand photography.

## Visual redesign
- Reworked around the supplied storefront sign: deep royal/navy blue, white, and warm gold accents.
- Added the supplied supplement-shelf photograph as the hero visual (`store-supplement-shelves.webp`).
- Replaced the prior green identity with a compact crown/AN badge inspired by the supplied crest.
- Product pack illustrations remain placeholders; do not present them as actual SKUs.
- Request original product photos and verified SKU details from the owner before publishing the catalogue.

## Production implementation plan
1. Confirm business requirements, legal business details, domain ownership and approved product catalogue.
2. Select a supported payment gateway and complete merchant KYC. Create payments server-side, verify signatures server-side, process webhooks, use idempotency keys, maintain pending/failed/refunded states and reconcile gateway settlements.
3. Select shipping aggregator/courier based on serviceability, COD availability, rates and reverse logistics. Create shipment, store AWB/tracking URL and process tracking webhooks.
4. Build secure backend/database, admin authentication, roles, audit log, backups and order notifications.
5. Add official WhatsApp/Instagram integration only with owner-controlled business accounts and approved API permissions.
6. Test payment success/failure/pending, duplicate callbacks, refunds, COD, cancellation, partial fulfilment, shipment exceptions and webhook retries before launch.

Never store card numbers, CVV, UPI PINs or gateway secrets in frontend code or this static demo.

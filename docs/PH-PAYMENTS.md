# Payments: Philippines + international cards

## Use now: GCash QR (manual)

No account approval or API key needed. In **Conexões → Checkout → GCash QR (manual)**, enter your GCash number, the account name, and optionally a public https link to your GCash QR image. Save and activate. Every payment link then shows the QR and/or number in pesos. The buyer pays and messages the seller; the seller clicks **Marcar paga** in **Cobranças** to close the deal. Nothing is auto-confirmed.

## Later: Xendit

This fork also adds **Xendit** as a checkout. The upstream Brazilian providers (Pix, Mercado Pago, Asaas, Stripe) are untouched. Stripe is not available to Philippine businesses, so Xendit is the practical replacement.

## Xendit — local payments and foreign cards

Xendit accepts GCash, Maya, online banking, and cards from the Philippines and abroad. Foreign Visa/Mastercard/JCB acceptance is enabled by Xendit after a short risk review — ask support to turn it on for your account. Charges are created in `PHP` (Philippine centavos in the database); the buyer's bank converts the amount and Xendit settles pesos to you.

Setup:

1. Create a Xendit account and get the secret key from Settings → Developers → API keys.
2. In **Conexões → Checkout → Xendit**, paste the secret key.
3. Optional but recommended: set a callback verification token in Xendit, then enter the same value as **Callback verification token** in the panel. The webhook URL shown there is `https://<your-app>/api/webhooks/xendit`.
4. Save and activate, then generate a test link in **Cobranças**.

## How confirmation works

- An Xendit invoice callback carries the charge token in `external_id`. The webhook checks the token, then re-checks the invoice with Xendit before marking the charge paid.
- The public `/pagar/<token>` page also polls Xendit whenever it is opened, so a missed webhook does not leave a paid charge stuck.
- A paid charge moves the linked business to **FECHADO** and emails the admin, exactly like the original providers.

## Notes

- The panel UI stays in Portuguese (upstream default). The provider name, fields and this document are in English.
- Prices remain integers in the database. With Xendit they are Philippine centavos; no database migration is needed.
- Never put API keys in `.env` or in the repository — keys are encrypted in the app's own database.

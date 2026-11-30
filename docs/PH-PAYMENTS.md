# Payments: GCash QR (Philippines)

This fork adds **GCash QR (manual)** as a checkout. No gateway account, API key, or approval is needed — it works with a personal GCash account. The upstream Brazilian providers (Pix, Mercado Pago, Asaas, Stripe) are untouched.

## Setup

1. The QR image is already built in and the checkout is active by default. Every new payment link shows the QR and the amount in pesos (₱) with no setup.
2. Optional: in **Conexões → Checkout → GCash QR (manual)**, add your full GCash number and account name to show a copy-and-send option next to the QR.
4. The buyer scans the QR or sends money to the number, then messages you the receipt. You click **Marcar paga** in **Cobranças**, which closes the linked deal and emails you — the same as any other provider.

## Notes

- Nothing is confirmed automatically. Always check your GCash app before marking a charge paid.
- Prices stay as integers in the database; with this provider they are Philippine centavos. No database migration is needed.
- Keep QR images on a public https URL you control. Never put account keys or secrets in `.env` or in the repository.

# Payments: GCash QR (Philippines)

This fork adds **GCash QR (manual)** as a checkout. No gateway account, API key, or approval is needed — it works with a personal GCash account. The upstream Brazilian providers (Pix, Mercado Pago, Asaas, Stripe) are untouched.

## Setup

1. In **Conexões → Checkout → GCash QR (manual)**, enter your GCash number and the account name.
2. Optional: paste a public https link to your GCash QR image. Payment links will show the QR and the number; without a QR link they show just the number.
3. Save and activate. Every new payment link now shows the amount in pesos (₱).
4. The buyer scans the QR or sends money to the number, then messages you the receipt. You click **Marcar paga** in **Cobranças**, which closes the linked deal and emails you — the same as any other provider.

## Notes

- Nothing is confirmed automatically. Always check your GCash app before marking a charge paid.
- Prices stay as integers in the database; with this provider they are Philippine centavos. No database migration is needed.
- Keep QR images on a public https URL you control. Never put account keys or secrets in `.env` or in the repository.

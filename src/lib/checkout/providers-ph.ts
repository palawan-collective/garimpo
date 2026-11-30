/**
 * Pure helpers for the manual GCash checkout. No framework imports here so
 * the payment details can be unit-tested directly.
 */

export type CheckoutValores = Record<string, string | boolean | string[]>;

/** QR hosted in the repo, used when no custom QR is configured. */
export const GCASH_QR_URL = "https://raw.githubusercontent.com/palawan-collective/garimpo/main/public/gcash-qr.jpeg";

/** Details shown on a manual GCash QR payment page. */
export function gcashDetalhes(v: CheckoutValores) {
  return {
    numero: String(v.numero ?? "").trim(),
    nome: String(v.nome ?? "").trim(),
    qrUrl: String(v.qrUrl ?? "").trim(),
  };
}

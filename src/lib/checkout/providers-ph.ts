/**
 * Pure helpers for the manual GCash checkout. No framework imports here so
 * the payment details can be unit-tested directly.
 */

export type CheckoutValores = Record<string, string | boolean | string[]>;

/** No default payment recipient: configure your own QR in Settings. */
export const GCASH_QR_URL = "";

/** Details shown on a manual GCash QR payment page. */
export function gcashDetalhes(v: CheckoutValores) {
  return {
    numero: String(v.numero ?? "").trim(),
    nome: String(v.nome ?? "").trim(),
    qrUrl: String(v.qrUrl ?? "").trim(),
  };
}

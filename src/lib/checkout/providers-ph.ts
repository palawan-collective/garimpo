/**
 * Pure helpers for the Philippines/global checkout providers (Xendit).
 * No framework imports here so the request shapes can be unit-tested directly.
 */

export type CheckoutValores = Record<string, string | boolean | string[]>;

// ------------------------------------------------------------------ Xendit

export const xenditBase = "https://api.xendit.co";

export function xenditAuth(secretKey: string): string {
  return `Basic ${Buffer.from(`${secretKey}:`, "utf8").toString("base64")}`;
}

export function xenditCurrency(v: CheckoutValores): string {
  return String(v.moeda || "PHP").toUpperCase();
}

export function xenditInvoiceBody(o: {
  token: string;
  titulo: string;
  descricao?: string | null;
  valorCentavos: number;
  moeda: string;
  base: string;
  callback: boolean;
  email?: string | null;
}): Record<string, unknown> {
  const descricao = o.descricao ? `${o.titulo} — ${o.descricao}` : o.titulo;
  const body: Record<string, unknown> = {
    external_id: o.token,
    amount: o.valorCentavos / 100,
    currency: o.moeda,
    description: descricao.slice(0, 250),
    success_redirect_url: `${o.base}/pagar/${o.token}?pago=1`,
    failure_redirect_url: `${o.base}/pagar/${o.token}`,
  };
  if (o.callback) body.callback_url = `${o.base}/api/webhooks/xendit`;
  if (o.email) body.customer = { email: o.email };
  return body;
}

export function xenditPaid(status: unknown): boolean {
  return status === "PAID";
}

/** Details shown on a manual GCash QR payment page. */
export function gcashDetalhes(v: CheckoutValores) {
  return {
    numero: String(v.numero ?? "").trim(),
    nome: String(v.nome ?? "").trim(),
    qrUrl: String(v.qrUrl ?? "").trim(),
  };
}

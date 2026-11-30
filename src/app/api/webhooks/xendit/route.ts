import { assinaturaXenditValida, conferirPagamento } from "@/lib/checkout";
import { integracao } from "@/lib/config";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Xendit invoice callback: checks the token, then confirms against the API. */
export async function POST(req: Request) {
  const v = await integracao("checkout", "xendit");
  if (!v) return Response.json({ ok: false }, { status: 404 });
  if (v.webhookToken && !assinaturaXenditValida(String(v.webhookToken), req.headers.get("x-callback-token"))) {
    return Response.json({ ok: false, erro: "assinatura" }, { status: 401 });
  }
  const e = (await req.json().catch(() => ({}))) as { external_id?: string; status?: string };
  if (e.status !== "PAID" || !e.external_id) return Response.json({ ok: true, ignorado: true });
  const c = await db.cobranca.findUnique({ where: { token: e.external_id } });
  if (c) await conferirPagamento(c.id);
  return Response.json({ ok: true });
}

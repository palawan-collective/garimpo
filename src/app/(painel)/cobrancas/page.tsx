import Link from "next/link";

import { cancelarCobranca, marcarPaga, novaCobranca } from "@/acoes/operacao";
import { Copiar, Enviar, Form } from "@/components/cliente";
import { Gaveta } from "@/components/gaveta";
import { Icone } from "@/components/icones";
import { Avatar, Cabecalho, Campo, quando, Vazio } from "@/components/ui";
import { ativo, enderecoPublico } from "@/lib/config";
import { db } from "@/lib/db";
import { formatarCentavos } from "@/lib/etapas";

export const metadata = { title: "Payments" };

const NOME_PROVEDOR: Record<string, string> = { mercadopago: "Mercado Pago", stripe: "Stripe", asaas: "Asaas", pix_manual: "Pix direto", gcash_manual: "GCash QR" };
const STATUS: Record<string, { nome: string; cor: string }> = {
  ABERTA: { nome: "Awaiting payment", cor: "selo-alerta" },
  PENDENTE: { nome: "Processing", cor: "selo-info" },
  PAGA: { nome: "Paid", cor: "selo-ok" },
  CANCELADA: { nome: "Cancelled", cor: "selo-erro" },
  EXPIRADA: { nome: "Expired", cor: "selo-erro" },
};

export default async function Cobrancas() {
  const [lista, checkout, base, pagas, abertas] = await Promise.all([
    db.cobranca.findMany({ orderBy: { criadoEm: "desc" }, take: 100, include: { negocio: { select: { id: true, nome: true } } } }),
    ativo("checkout"),
    enderecoPublico(),
    db.cobranca.aggregate({ where: { status: "PAGA" }, _sum: { valor: true }, _count: { _all: true } }),
    db.cobranca.aggregate({ where: { status: { in: ["ABERTA", "PENDENTE"] }, expiraEm: { gt: new Date() } }, _sum: { valor: true }, _count: { _all: true } }),
  ]);
  const conversao = lista.length ? Math.round((pagas._count._all / lista.length) * 100) : 0;
  return (
    <>
      <Cabecalho
        sobre="Billing"
        titulo="Payments"
        sub={checkout ? `GCash payment links. Verify transfers manually before confirming payment.` : "Configure GCash to create payment links."}
        acoes={
          checkout ? (
            <Gaveta rotulo="New link" titulo="New payment link" descricao={`Payment method: GCash.`}>
              <Form acao={novaCobranca} fecharAoSalvar className="flex flex-col gap-4">
                <Campo rotulo="Payment title">
                  <input name="titulo" className="campo" placeholder="Business website + domain" required />
                </Campo>
                <div className="grid grid-cols-2 gap-3">
                  <Campo rotulo="Amount (PHP)">
                    <input name="valor" className="campo num" inputMode="decimal" placeholder="497.00" required />
                  </Campo>
                  <Campo rotulo="Valid for (days)">
                    <input name="validade" type="number" min={1} max={90} defaultValue={7} className="campo num" />
                  </Campo>
                </div>
                <Campo rotulo="Customer name">
                  <input name="nomeCliente" className="campo" />
                </Campo>
                <Campo rotulo="Customer email" dica="Optional.">
                  <input name="email" type="email" className="campo" />
                </Campo>
                <Campo rotulo="Description">
                  <textarea name="descricao" rows={3} className="campo" />
                </Campo>
                <Enviar className="btn btn-acao btn-lg">Create link</Enviar>
              </Form>
            </Gaveta>
          ) : (
            <Link href="/conexoes?g=checkout" className="btn btn-acao">
              <Icone nome="conexoes" /> Configure GCash
            </Link>
          )
        }
      />

      <section className="escalonado mb-8 grid gap-4 sm:grid-cols-3">
        <div className="caixa hachura p-5">
          <p className="rotulo">Received</p>
          <p className="num mt-2 text-[30px] font-medium leading-none text-ok">{formatarCentavos(pagas._sum.valor ?? 0, checkout?.id)}</p>
          <p className="mt-2 text-[13px] text-tinta-3">{pagas._count._all} {pagas._count._all === 1 ? "payment" : "payments"}</p>
        </div>
        <div className="caixa hachura p-5">
          <p className="rotulo">Outstanding</p>
          <p className="num mt-2 text-[30px] font-medium leading-none">{formatarCentavos(abertas._sum.valor ?? 0, checkout?.id)}</p>
          <p className="mt-2 text-[13px] text-tinta-3">{abertas._count._all} {abertas._count._all === 1 ? "active link" : "active links"}</p>
        </div>
        <div className="caixa hachura p-5">
          <p className="rotulo">Conversion rate</p>
          <p className="num mt-2 text-[30px] font-medium leading-none">{conversao}%</p>
          <p className="mt-2 text-[13px] text-tinta-3">of created links</p>
        </div>
      </section>

      {lista.length ? (
        <ul className="caixa escalonado divide-y divide-linha">
          {lista.map((c) => {
            const st = STATUS[c.status] ?? { nome: c.status, cor: "" };
            const aberta = c.status !== "PAGA" && c.status !== "CANCELADA";
            return (
              <li key={c.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <Avatar nome={c.nomeCliente ?? c.negocio?.nome ?? c.titulo} tamanho={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold">{c.titulo}</p>
                  <p className="truncate text-[13px] text-tinta-3">
                    {[c.nomeCliente, c.negocio?.nome, NOME_PROVEDOR[c.provedor], c.agenteNome && `by ${c.agenteNome}`, quando(c.criadoEm)].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <span className={`selo ${st.cor}`}>{st.nome}</span>
                <span className="num w-[110px] text-right text-[17px] font-medium">{formatarCentavos(c.valor, c.provedor)}</span>
                <div className="flex items-center gap-1.5">
                  <Copiar texto={`${base}/pagar/${c.token}`} rotulo="Copy link" />
                  {aberta && (
                    <>
                      <form action={marcarPaga.bind(null, c.id)}>
                        <button className="btn btn-fantasma btn-sm">Mark paid</button>
                      </form>
                      <form action={cancelarCobranca.bind(null, c.id)}>
                        <button className="btn btn-fantasma btn-sm text-tinta-3">Cancel</button>
                      </form>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <Vazio icone="cobrancas" titulo="No payments yet" texto="Create a GCash payment link here or from a business profile. Confirm the transfer manually in your GCash account." />
      )}
    </>
  );
}

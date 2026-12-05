import { CampoCidade } from "@/components/campo-cidade";
import Link from "next/link";

import { novoNegocio } from "@/acoes/operacao";
import { Enviar, Form } from "@/components/cliente";
import { Gaveta } from "@/components/gaveta";
import { Icone } from "@/components/icones";
import { Quadro, type Cartao } from "@/components/quadro";
import { Cabecalho, Campo, quando, Vazio } from "@/components/ui";
import { db } from "@/lib/db";
import { brl, NOME_MOTIVO, type Motivo } from "@/lib/etapas";

export const metadata = { title: "Pipeline" };

export default async function Esteira({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const negocios = await db.negocio.findMany({
    where: q ? { OR: [{ nome: { contains: q } }, { cidade: { contains: q } }, { categoria: { contains: q } }] } : {},
    orderBy: [{ etapaEm: "desc" }],
    take: 600,
    select: {
      id: true,
      nome: true,
      cidade: true,
      etapa: true,
      etapaEm: true,
      criadoEm: true,
      valorFechado: true,
      motivoDescarte: true,
      semWhatsapp: true,
      conversaPausada: true,
      whatsapp: true,
      eventos: { orderBy: { criadoEm: "desc" }, take: 1, where: { tipo: { in: ["MENSAGEM_ENVIADA", "RESPOSTA_RECEBIDA", "NOTA"] } }, select: { texto: true } },
    },
  });
  const cartoes: Cartao[] = negocios.map((n) => ({
    id: n.id,
    nome: n.nome,
    cidade: n.cidade,
    etapa: n.etapa,
    ultimo: n.eventos[0]?.texto ?? null,
    quando: quando(n.etapaEm ?? n.criadoEm),
    valor: n.valorFechado ? brl(n.valorFechado) : null,
    alerta: n.etapa === "DESCARTADO" ? (NOME_MOTIVO[n.motivoDescarte as Motivo] ?? null) : !n.whatsapp ? "No WhatsApp number recorded" : n.semWhatsapp ? "Number not on WhatsApp" : n.conversaPausada ? "Conversation paused" : null,
  }));
  return (
    <>
      <Cabecalho
        sobre="Operations"
        titulo="Pipeline"
        sub="Leads advance automatically when a preview is generated, a message is sent, or a reply arrives. Drag cards to move them manually."
        acoes={
          <>
            <form className="relative flex">
              <Icone nome="busca" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-3" />
              <input name="q" defaultValue={q} placeholder="Search name or city" className="campo h-[38px] w-[220px] pl-9" />
            </form>
            <Gaveta rotulo="Add business" botao="btn btn-linha" titulo="Add business" descricao="An existing business with the same WhatsApp number will be opened instead of creating a duplicate.">
              <Form acao={novoNegocio} className="flex flex-col gap-4">
                <Campo rotulo="Business name">
                  <input name="nome" className="campo" required />
                </Campo>
                <Campo rotulo="WhatsApp" dica="Include the international country code, for example +63.">
                  <input name="whatsapp" className="campo num" inputMode="tel" />
                </Campo>
                <div className="grid grid-cols-2 gap-3">
                  <Campo rotulo="City">
                    <CampoCidade />
                  </Campo>
                  <Campo rotulo="Category">
                    <input name="categoria" className="campo" />
                  </Campo>
                </div>
                <Campo rotulo="Instagram">
                  <input name="instagram" className="campo" placeholder="@" />
                </Campo>
                <Campo rotulo="Notes">
                  <textarea name="observacoes" rows={3} className="campo" />
                </Campo>
                <Enviar className="btn btn-acao btn-lg">Add business</Enviar>
              </Form>
            </Gaveta>
            <Link href="/rastro" className="btn btn-acao">
              <Icone nome="rastro" /> Search Maps
            </Link>
          </>
        }
      />
      {cartoes.length ? <Quadro cartoes={cartoes} /> : <Vazio icone="esteira" titulo={q ? "No matching businesses." : "Your pipeline is empty."} texto="Search for businesses, add them manually, or create them through the API (POST /api/v1/negocios)." acao={<Link href="/rastro" className="btn btn-acao btn-sm">Open business search</Link>} />}
    </>
  );
}

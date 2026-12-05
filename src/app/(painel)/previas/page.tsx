import Link from "next/link";

import { Copiar } from "@/components/cliente";
import { Icone } from "@/components/icones";
import { Cabecalho, Caixa, quando, Vazio } from "@/components/ui";
import { enderecoPublico } from "@/lib/config";
import { db } from "@/lib/db";
import { marcacoes } from "@/lib/modelos";

export const metadata = { title: "Previews & templates" };

export default async function Previas() {
  const [modelos, previas, base] = await Promise.all([
    db.modelo.findMany({ orderBy: { atualizadoEm: "desc" }, include: { _count: { select: { previas: true } } } }),
    db.previa.findMany({ orderBy: { criadoEm: "desc" }, take: 40, include: { negocio: { select: { id: true, nome: true } }, modelo: { select: { nome: true } } } }),
    enderecoPublico(),
  ]);
  return (
    <>
      <Cabecalho sobre="Resources" titulo="Previews & templates" sub="Turn any HTML page into a reusable template. Each personalized preview has its own link." acoes={<Link href="/previas/modelos/novo" className="btn btn-acao"><Icone nome="upload" /> Import template</Link>} />

      <h2 className="mb-4 text-[19px]">Templates</h2>
      {modelos.length ? (
        <ul className="escalonado grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {modelos.map((m) => {
            const vars = marcacoes(m.html);
            return (
              <li key={m.id} className="caixa caixa-viva relative flex flex-col overflow-hidden">
                <div className="relative h-[190px] overflow-hidden border-b border-linha bg-white">
                  <iframe src={`/ver-modelo/${m.id}`} title={`Thumbnail for ${m.nome}`} sandbox="" loading="lazy" tabIndex={-1} className="pointer-events-none absolute left-0 top-0 h-[680px] w-[1440px] origin-top-left scale-[0.27] border-0 bg-white" />
                </div>
                <div className="flex flex-1 flex-col gap-1 p-4">
                  <Link href={`/previas/modelos/${m.id}`} className="display text-[17px] after:absolute after:inset-0 after:content-['']">
                    {m.nome}
                  </Link>
                  <p className="text-[13px] text-tinta-3">
                    {vars.length} {vars.length === 1 ? "variable" : "variables"} · {m._count.previas} {m._count.previas === 1 ? "preview" : "previews"}
                    {!m.ativo && " · disabled"}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <Vazio titulo="No templates yet" texto="Import an HTML page and turn its business details into reusable variables." acao={<Link href="/previas/modelos/novo" className="btn btn-acao btn-sm">Import template</Link>} />
      )}

      <h2 className="mb-4 mt-12 text-[19px]">Generated previews</h2>
      <Caixa corpo="overflow-x-auto">
        {previas.length ? (
          <table className="tabela min-w-[720px]">
            <thead>
              <tr>
                <th>Business</th>
                <th>Template</th>
                <th>Status</th>
                <th>Visits</th>
                <th>Created</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {previas.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link href={`/negocios/${p.negocio.id}`} className="font-medium hover:underline">
                      {p.negocio.nome}
                    </Link>
                  </td>
                  <td className="text-tinta-2">{p.modelo.nome}</td>
                  <td>
                    <span className={`selo ${p.status === "APROVADA" ? "selo-ok" : p.status === "ENVIADA" ? "selo-info" : p.status === "DESCARTADA" || p.expiraEm < new Date() ? "selo-erro" : ""}`}>{p.expiraEm < new Date() ? "Expired" : (({ APROVADA: "Approved", ENVIADA: "Sent", DESCARTADA: "Discarded", GERADA: "Generated", RASCUNHO: "Draft", PRONTA: "Ready" } as Record<string, string>)[p.status] ?? p.status)}</span>
                  </td>
                  <td className="num">{p.visitas}</td>
                  <td className="text-tinta-3">{quando(p.criadoEm)}</td>
                  <td className="text-right">
                    <span className="inline-flex gap-2">
                      <a href={`/p/${p.slug}`} target="_blank" rel="noreferrer" className="btn btn-linha btn-sm">
                        Open
                      </a>
                      <Copiar texto={`${base}/p/${p.slug}`} rotulo="Link" />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-4 text-[14px] text-tinta-3 sm:p-5">Generate your first preview from a business in the pipeline.</p>
        )}
      </Caixa>
    </>
  );
}

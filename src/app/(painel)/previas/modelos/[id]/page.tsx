import { notFound } from "next/navigation";

import { apagarModelo, salvarModelo, salvarTrocas } from "@/acoes/material";
import { Confirmar, Enviar, Form } from "@/components/cliente";
import { Cabecalho, Caixa, Campo } from "@/components/ui";
import { db } from "@/lib/db";
import { candidatos, marcacoes, VARIAVEIS, type Troca } from "@/lib/modelos";

export const metadata = { title: "Template" };

export default async function Modelo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = await db.modelo.findUnique({ where: { id }, include: { _count: { select: { previas: true } } } });
  if (!m) notFound();
  let trocas: Troca[] = [];
  try {
    trocas = JSON.parse(m.trocas);
  } catch {
    /* sem trocas */
  }
  const lista = candidatos(m.html);
  for (const t of trocas) if (!lista.some((c) => c.texto === t.de)) lista.unshift({ texto: t.de, onde: "Saved replacement", sugestao: t.para });
  const escolhido = (texto: string) => trocas.find((t) => t.de === texto)?.para ?? "";
  const ids = new Set<string>(VARIAVEIS.map((v) => v.id));
  const proprias = [...new Set([...marcacoes(m.html), ...trocas.map((t) => t.para)])].filter((v) => !ids.has(v));

  return (
    <>
      <Cabecalho
        titulo={m.nome}
        voltar={{ href: "/previas", texto: "Previews & templates" }}
        sub={`${m._count.previas} ${m._count.previas === 1 ? "preview generated" : "previews generated"} from this template.`}
        acoes={
          <a href={`/ver-modelo/${m.id}`} target="_blank" rel="noreferrer" className="btn btn-linha">
            View full screen ↗
          </a>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Caixa titulo="Dynamic content" sub="Select a variable for each detected text fragment. Leave blank to retain the original text." corpo="">
            {lista.length ? (
              <Form acao={salvarTrocas.bind(null, m.id)}>
                <ul className="divide-y divide-linha">
                  {lista.map((c, i) => (
                    <li key={c.texto} className="grid gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_200px] sm:items-center sm:px-5">
                      <input type="hidden" name={`de_${i}`} value={c.texto} />
                      <div className="min-w-0">
                        <p className="truncate text-[14px]" title={c.texto}>
                          {c.texto}
                        </p>
                        <p className="text-[12px] text-tinta-3">
                          {c.onde}
                          {c.sugestao && !escolhido(c.texto) && ` · suggestion: ${c.sugestao}`}
                        </p>
                      </div>
                      <select name={`para_${i}`} defaultValue={escolhido(c.texto)} className="campo h-9 text-[14px]">
                        <option value="">Keep original</option>
                        {VARIAVEIS.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.rotulo}
                          </option>
                        ))}
                        {proprias.map((v) => (
                          <option key={v} value={v}>
                            {`{{${v}}}`}
                          </option>
                        ))}
                      </select>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-3 border-t border-linha px-4 py-3 sm:px-5">
                  <Enviar className="btn btn-acao btn-sm">Save replacements</Enviar>
                  <span className="text-[13px] text-tinta-3">The preview updates when saved.</span>
                </div>
              </Form>
            ) : (
              <p className="px-4 py-5 text-[14px] text-tinta-3 sm:px-5">No candidate text detected. Insert placeholders directly in the HTML below, such as {"{{nome}}"}.</p>
            )}
          </Caixa>

          <Caixa titulo="Available variables" sub="Use double braces in your HTML. New variables such as {{slogan}} become fields when generating a preview." corpo="px-4 py-4 sm:px-5">
            <ul className="grid gap-x-4 gap-y-1.5 text-[13px] sm:grid-cols-2">
              {VARIAVEIS.map((v) => (
                <li key={v.id} className="flex items-baseline justify-between gap-2">
                  <code className="num text-tinta">{`{{${v.id}}}`}</code>
                  <span className="truncate text-tinta-3">{v.rotulo}</span>
                </li>
              ))}
            </ul>
          </Caixa>

          <Caixa titulo="HTML">
            <Form acao={salvarModelo.bind(null, m.id)} className="flex flex-col gap-3">
              <Campo rotulo="Name">
                <input name="nome" defaultValue={m.nome} className="campo" />
              </Campo>
              <textarea name="html" defaultValue={m.html} rows={16} className="campo num text-[12.5px] leading-[1.45]" spellCheck={false} />
              <label className="flex items-center gap-2 text-[14px]">
                <input type="checkbox" name="ativo" defaultChecked={m.ativo} className="accent-[var(--acao)]" /> Available for generating previews
              </label>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Enviar className="btn btn-linha">Save HTML</Enviar>
              </div>
            </Form>
            <form action={apagarModelo.bind(null, m.id)} className="mt-4 border-t border-linha pt-4">
              <Confirmar texto="Deletes the template and its previews. Click again to confirm.">Delete template</Confirmar>
            </form>
          </Caixa>
        </div>

        <div className="min-w-0 xl:sticky xl:top-6 xl:self-start">
          <div className="caixa overflow-hidden">
            <p className="border-b border-linha px-4 py-2.5 text-[13px] text-tinta-3">Preview with sample data</p>
            <iframe key={m.atualizadoEm.toISOString()} src={`/ver-modelo/${m.id}`} title="Template preview" sandbox="allow-scripts" className="h-[78vh] w-full border-0 bg-white" />
          </div>
        </div>
      </div>
    </>
  );
}

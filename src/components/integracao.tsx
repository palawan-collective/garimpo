import { Check, ExternalLink } from "lucide-react";
import Link from "next/link";

import { ativarConexao, removerConexao, salvarConexao } from "@/acoes/conexoes";
import { Confirmar, Copiar, Enviar, Form } from "@/components/cliente";
import { Expansivel } from "@/components/gaveta";
import { BotaoTestar } from "@/components/testar";
import { LogoMarca } from "@/components/marcas";
import { Campo } from "@/components/ui";
import { grupo as pegarGrupo, type GrupoId } from "@/lib/catalogo";
import type { ResumoCampo } from "@/lib/config";

type Resumo = { ativo: string | null; provedores: Record<string, Record<string, ResumoCampo>> };

export function SiglaProvedor({ id, tamanho = 40 }: { id: string; tamanho?: number }) {
  return <LogoMarca id={id} tamanho={tamanho} />;
}

/** Escolher provedor + chaves (num card fechado) + testar. Usado em Conexões e na instalação. */
export function Integracao({ grupoId, resumo, escolhido, hrefDe, proximo, webhooks, aberto = false }: { grupoId: GrupoId; resumo: Resumo; escolhido?: string; hrefDe: (p: string) => string; proximo?: string; webhooks?: Record<string, string[]>; aberto?: boolean }) {
  const g = pegarGrupo(grupoId);
  const atual = g.provedores.find((p) => p.id === (escolhido ?? resumo.ativo)) ?? g.provedores[0];
  const salvo = resumo.provedores[atual.id];
  const ligado = resumo.ativo === atual.id;
  const preenchidos = atual.campos.filter((c) => salvo?.[c.id]?.preenchido);

  return (
    <div className="flex flex-col gap-6">
      {g.multiplo && g.provedores.length > 1 && (
        <div role="tablist" aria-label={g.pergunta} className="escalonado grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {g.provedores.map((p) => {
            const sel = p.id === atual.id;
            const emUso = resumo.ativo === p.id;
            return (
              <Link
                key={p.id}
                href={hrefDe(p.id)}
                role="tab"
                aria-selected={sel}
                scroll={false}
                className={`caixa caixa-viva hachura relative flex flex-col gap-3 p-4 ${sel ? "border-acao shadow-[0_0_0_1px_var(--acao),var(--sombra-alta)]" : ""}`}
              >
                <span className="flex items-center justify-between">
                  <SiglaProvedor id={p.id} tamanho={36} />
                  {emUso ? (
                    <span className="selo selo-ok">
                      <Check className="h-3 w-3" /> In use
                    </span>
                  ) : resumo.provedores[p.id] ? (
                    <span className="selo">Saved</span>
                  ) : null}
                </span>
                <span>
                  <span className="display block text-[16px]">{p.nome}</span>
                  <span className="mt-1 line-clamp-2 text-[13px] leading-snug text-tinta-3">{p.resumo}</span>
                </span>
              </Link>
            );
          })}
        </div>
      )}

      <section className="caixa p-5 sm:p-6">
        <div className="flex flex-wrap items-start gap-4">
          <SiglaProvedor id={atual.id} tamanho={48} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[20px]">{atual.nome}</h3>
              {ligado ? <span className="selo selo-ok">Enabled</span> : salvo ? <span className="selo">Saved, not enabled</span> : <span className="selo selo-alerta">Not configured</span>}
            </div>
            <p className="mt-1 max-w-[70ch] text-[14px] text-tinta-3">{atual.resumo}</p>
            {atual.ondePegar && (
              <a href={atual.ondePegar.link} target="_blank" rel="noreferrer" className="link mt-2 inline-flex items-center gap-1 text-[13px]">
                Where to get it: {atual.ondePegar.texto} <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {salvo && !ligado && (
              <form action={ativarConexao.bind(null, grupoId, atual.id)}>
                <button className="btn btn-acao btn-sm">Enable</button>
              </form>
            )}
            {salvo && <BotaoTestar grupo={grupoId} provedor={atual.id} />}
          </div>
        </div>

        {salvo && (
          <dl className="mt-5 grid gap-x-6 gap-y-3 rounded-xl bg-rebaixo/60 p-4 sm:grid-cols-2">
            {atual.campos.map((c) => (
              <div key={c.id} className="min-w-0">
                <dt className="text-[12px] text-tinta-3">{c.rotulo}</dt>
                <dd className={`truncate text-[14px] ${c.secreto ? "num" : ""}`}>{salvo[c.id]?.preenchido ? (c.id === "qrUrl" && salvo[c.id].mostra.startsWith("data:") ? "Uploaded image" : salvo[c.id].mostra) : <span className="text-tinta-3">—</span>}</dd>
              </div>
            ))}
          </dl>
        )}

        {webhooks?.[atual.id] && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-linha-forte px-4 py-3">
            <span className="text-[13px] font-semibold text-tinta-2">Webhook</span>
            <code className="num min-w-0 flex-1 truncate text-[13px]">{webhooks[atual.id][0]}</code>
            <Copiar texto={webhooks[atual.id][0]} />
          </div>
        )}
        {atual.servico && (
          <p className="mt-4 text-[13px] text-tinta-3">
            Roda com o serviço <code className="kbd">{atual.servico}</code>. <code className="kbd">npm run tudo</code> sobe tudo junto.
          </p>
        )}
      </section>

      <Expansivel
        key={atual.id}
        icone="cadeado"
        titulo={salvo ? "Edit configuration" : `Configure ${atual.nome}`}
        resumo={salvo ? `${preenchidos.length} de ${atual.campos.length} fields configured` : (() => { const n = atual.campos.filter((c) => !c.opcional).length; return `${n} ${n === 1 ? "required field" : "required fields"}`; })()}
        acao={salvo ? "Edit" : "Configure"}
        aberto={aberto && !salvo}
      >
        <Form acao={salvarConexao.bind(null, grupoId, atual.id)}>
          {proximo && <input type="hidden" name="proximo" value={proximo} />}
          <div className="grid gap-4 md:grid-cols-2">
            {atual.campos.map((c) =>
              c.tipo === "booleano" ? (
                <label key={c.id} className="flex items-center gap-2.5 self-end pb-2.5 text-[14px]">
                  <input type="checkbox" name={c.id} defaultChecked={salvo?.[c.id]?.mostra === "true"} className="h-4 w-4 accent-[var(--acao)]" />
                  {c.rotulo}
                </label>
              ) : (
                <Campo key={c.id} rotulo={<>{c.rotulo}{c.opcional && <span className="font-normal text-tinta-3"> · optional</span>}</>} dica={c.secreto && salvo?.[c.id]?.preenchido ? `Saved (${salvo[c.id].mostra}). Leave blank to keep.` : c.dica}>
                  <input
                    name={c.id}
                    type={c.secreto ? "password" : c.tipo === "url" ? "url" : "text"}
                    className={`campo ${c.secreto ? "num text-[14px]" : ""}`}
                    defaultValue={c.secreto || (c.id === "qrUrl" && salvo?.[c.id]?.mostra.startsWith("data:")) ? "" : (salvo?.[c.id]?.mostra ?? "")}
                    placeholder={c.secreto && salvo?.[c.id]?.preenchido ? salvo[c.id].mostra : c.exemplo}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </Campo>
              ),
            )}
          </div>
          {atual.id === "gcash_manual" && (
            <div className="mt-5 flex flex-col gap-3">
              {salvo?.qrUrl?.mostra ? <img src={salvo.qrUrl.mostra} alt="Configured GCash QR" width={180} height={180} className="rounded-lg border border-linha bg-white object-contain" /> : <div className="grid h-[180px] w-[180px] place-content-center rounded-lg border border-dashed border-linha text-center">GCash QR placeholder</div>}
              <Campo rotulo="Upload GCash QR image" dica="PNG or JPEG, maximum 512 KB. A new upload replaces the previous image.">
                <input type="file" name="gcashQrFile" accept="image/png,image/jpeg" className="campo" />
              </Campo>
              <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" name="removeGcashQr" /> Remove current QR image</label>
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Enviar>{ligado ? "Save and test" : "Save, enable and test"}</Enviar>
            {salvo && (
              <span className="text-[13px] text-tinta-3">Secret keys are encrypted in the database.</span>
            )}
          </div>
        </Form>
        {salvo && (
          <form action={removerConexao.bind(null, grupoId, atual.id)} className="mt-5 border-t border-linha pt-4">
            <Confirmar>Remove provider configuration</Confirmar>
          </form>
        )}
      </Expansivel>
    </div>
  );
}

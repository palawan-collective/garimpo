import Link from "next/link";

import { alternarSkill, importarSkills, recarregarPasta } from "@/acoes/material";
import { Enviar, Form } from "@/components/cliente";
import { Gaveta } from "@/components/gaveta";
import { Icone, iconeDaSkill } from "@/components/icones";
import { Interruptor } from "@/components/interruptor";
import { Cabecalho, Campo, Vazio } from "@/components/ui";
import { db } from "@/lib/db";
import { REPO_PADRAO } from "@/lib/skills";

export const metadata = { title: "Agent skills" };

const ORIGEM: Record<string, string> = { pasta: "Bundled", github: "GitHub", api: "Created by agent", painel: "Created in dashboard" };

/** "03-negociacao-whatsapp" → { numero: "03", nome: "Negociação whatsapp" } */
function legivel(slug: string) {
  const m = slug.match(/^(\d{1,3})-(.*)$/);
  const resto = (m ? m[2] : slug).replace(/-/g, " ");
  const acentos: Record<string, string> = { prospeccao: "prospecção", negociacao: "negociação", objecoes: "objeções", governanca: "governança", operacao: "operação", psicologia: "psicologia", arquitetura: "arquitetura" };
  const known: Record<string,string> = { "00-operador-garimpo": "Platform operator", "01-prospeccao-fria": "Prospecting", "02-pesquisa-de-lead": "Lead research", "03-negociacao-whatsapp": "WhatsApp negotiation", "04-quebra-de-objecoes": "Handling objections", "05-follow-up-e-reconquista": "Follow-up and re-engagement", "06-lista-negra-e-governanca": "Blocked terms and governance", "07-psicologia-por-perfil": "Customer communication", "08-arquitetura-operacao-24-7": "24/7 operations" };
  if (known[slug]) return { numero: m?.[1] ?? null, nome: known[slug] };
  const nome = resto
    .split(" ")
    .map((p) => acentos[p] ?? p)
    .join(" ");
  return { numero: m?.[1] ?? null, nome: nome.charAt(0).toUpperCase() + nome.slice(1) };
}

export default async function Skills() {
  const skills = await db.skill.findMany({ orderBy: { slug: "asc" }, select: { id: true, slug: true, descricao: true, ativa: true, origem: true, conteudo: true } });
  const ativas = skills.filter((s) => s.ativa).length;
  const leitura = Math.round(skills.filter((s) => s.ativa).reduce((t, s) => t + s.conteudo.split(/\s+/).length, 0) / 220);
  return (
    <>
      <Cabecalho
        sobre="Resources"
        titulo="Agent skills"
        sub="Operating instructions for your agents. Active skills are available at GET /api/v1/skills."
        acoes={
          <>
            <Gaveta rotulo="Reload bundled skills" icone="recarregar" botao="btn btn-linha" titulo="Bundled skills directory" descricao="Bundled skills are installed automatically. Reload after file changes. Dashboard-edited skills are preserved.">
              <Form acao={recarregarPasta}>
                <Enviar className="btn btn-acao btn-lg w-full">Reload now</Enviar>
              </Form>
            </Gaveta>
            <Gaveta rotulo="Import from GitHub" icone="github" botao="btn btn-linha" titulo="Import from GitHub" descricao="Each directory containing SKILL.md is imported with its supporting files.">
              <Form acao={importarSkills} className="flex flex-col gap-4">
                <Campo rotulo="Repository">
                  <input name="repo" className="campo num text-[14px]" defaultValue={REPO_PADRAO} required />
                </Campo>
                <Campo rotulo="GitHub token" dica="Only needed for private repositories.">
                  <input name="token" type="password" className="campo" autoComplete="off" />
                </Campo>
                <Enviar className="btn btn-acao btn-lg" pendente="Importing…">
                  Import
                </Enviar>
              </Form>
            </Gaveta>
            <Link href="/skills/nova" className="btn btn-acao">
              <Icone nome="mais" /> New skill
            </Link>
          </>
        }
      />

      <div className="mb-6 flex flex-wrap gap-x-8 gap-y-2 text-[14px] text-tinta-3">
        <span>
          <b className="num text-[18px] font-medium text-tinta">{ativas}</b> active out of {skills.length}
        </span>
        <span>
          <b className="num text-[18px] font-medium text-tinta">~{leitura}</b> min estimated reading time
        </span>
      </div>

      {skills.length ? (
        <ul className="escalonado grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {skills.map((s) => {
            const { numero, nome } = legivel(s.slug);
            return (
              <li key={s.id} className={`caixa caixa-viva hachura group relative flex flex-col p-5 ${s.ativa ? "" : "opacity-60"}`}>
                <div className="flex items-start justify-between gap-3">
                  <span className="icone-chip h-11 w-11 rounded-[14px]">
                    <Icone nome={iconeDaSkill(s.slug, s.descricao)} className="h-5 w-5" />
                  </span>
                  <Interruptor ligado={s.ativa} acao={alternarSkill.bind(null, s.id, !s.ativa)} rotulo={`Enable ${nome}`} />
                </div>
                <Link href={`/skills/${s.slug}`} className="mt-5 block after:absolute after:inset-0 after:content-['']">
                  {numero && <span className="num text-[12px] text-tinta-3">{numero}</span>}
                  <h2 className="text-[19px] leading-snug">{nome}</h2>
                </Link>
                <p className="mt-2 line-clamp-3 flex-1 text-[14px] leading-relaxed text-tinta-2">{s.descricao || "No description."}</p>
                <div className="mt-5 flex items-center justify-between border-t border-linha pt-3.5 text-[12px] text-tinta-3">
                  <span>{ORIGEM[s.origem] ?? s.origem}</span>
                  <span className="num">{Math.max(1, Math.round(s.conteudo.split(/\s+/).length / 220))} min</span>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <Vazio icone="skills" titulo="No skills yet" texto="Import from GitHub or reload the bundled skills." />
      )}
    </>
  );
}

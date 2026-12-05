import { redirect } from "next/navigation";

import { estadoOnboarding } from "@/acoes/onboarding";
import { Menu } from "@/components/menu";
import { configGeral, resumoIntegracoes } from "@/lib/config";
import { db } from "@/lib/db";
import { exigirUsuario, fecharSessao } from "@/lib/sessao";

export const dynamic = "force-dynamic";

async function sair() {
  "use server";
  await fecharSessao();
  redirect("/entrar");
}

export default async function LayoutPainel({ children }: { children: React.ReactNode }) {
  const usuario = await exigirUsuario();
  const [geral, resumo, naoLidas] = await Promise.all([
    configGeral(),
    resumoIntegracoes(),
    db.negocio.count({ where: { etapa: "RESPONDEU", conversaPausada: false } }),
  ]);
  const grupos = [
    {
      nome: "Operations",
      itens: [
        { href: "/", nome: "Overview", icone: "visao" as const },
        { href: "/esteira", nome: "Pipeline", icone: "esteira" as const },
        { href: "/rastro", nome: "Business search", icone: "rastro" as const },
        { href: "/conversas", nome: "Conversations", conta: naoLidas, icone: "conversas" as const },
      ],
    },
    {
      nome: "Resources",
      itens: [
        { href: "/previas", nome: "Previews & templates", icone: "previas" as const },
        { href: "/skills", nome: "Agent skills", icone: "skills" as const },
        { href: "/lista-negra", nome: "Blocked terms", icone: "lista" as const },
      ],
    },
    { nome: "Billing", itens: [{ href: "/cobrancas", nome: "Payments", icone: "cobrancas" as const }] },
    {
      nome: "Settings",
      itens: [
        { href: "/conexoes", nome: "Integrations", icone: "conexoes" as const },
        { href: "/chaves", nome: "API & keys", icone: "chaves" as const },
        { href: "/conta", nome: "Account & settings", icone: "conta" as const },
        { href: "/onboarding", nome: "Setup", icone: "conexoes" as const },
      ],
    },
    { nome: "Community", itens: [{ href: "/pedagio", nome: "Community links", icone: "pedagio" as const }] },
  ];
  return (
    <div className="min-h-[100svh]">
      <Menu nomeSistema={geral.nomeSistema} usuario={usuario.nome} email={usuario.email} grupos={grupos} sair={sair} conexoes={{ checkout: !!resumo.checkout?.ativo, whatsapp: !!resumo.whatsapp?.ativo, rastro: !!resumo.rastro?.ativo, email: !!resumo.email?.ativo }} />
      <div className="conteudo-painel">
        <main className="mx-auto w-full max-w-[1240px] px-4 pb-24 pt-7 sm:px-10 sm:pt-10">{children}</main>
      </div>
    </div>
  );
}

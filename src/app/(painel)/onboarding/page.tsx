import Link from "next/link";

import { concluirOnboarding, estadoOnboarding, salvarAlvo, salvarGcash, salvarIdentidade } from "@/acoes/onboarding";
import { Enviar, Form } from "@/components/cliente";
import { Campo } from "@/components/ui";
import { resumoIntegracoes } from "@/lib/config";
import { db } from "@/lib/db";
import { exigirUsuario } from "@/lib/sessao";

export const dynamic = "force-dynamic";
export const metadata = { title: "Setup" };

function Etapa({ n, titulo, descricao, pronto, children }: { n: number; titulo: string; descricao: string; pronto: boolean; children: React.ReactNode }) {
  return (
    <section className="caixa p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className={`num flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] ${pronto ? "bg-ok/15 text-ok" : "bg-rebaixo text-tinta-3"}`}>{pronto ? "✓" : n}</span>
          <div>
            <h2 className="text-[16px] font-semibold">{titulo}</h2>
            <p className="mt-1 max-w-[62ch] text-[13px] text-tinta-3">{descricao}</p>
          </div>
        </div>
        <span className={`selo ${pronto ? "selo-ok" : "selo-alerta"}`}>{pronto ? "Done" : "To do"}</span>
      </div>
      {!pronto && <div className="mt-5 border-t border-linha pt-5">{children}</div>}
    </section>
  );
}

export default async function Onboarding() {
  const eu = await exigirUsuario();
  const [estado, resumo, total] = await Promise.all([estadoOnboarding(), resumoIntegracoes(), db.negocio.count()]);
  const whatsapp = !!resumo.whatsapp?.ativo;
  const maps = !!resumo.rastro?.ativo;
  const etapas = [estado.identidade, estado.gcash, whatsapp, maps, !!estado.alvo, estado.concluido];
  const feitas = etapas.filter(Boolean).length;

  return (
    <div className="mx-auto max-w-[900px]">
      <p className="num text-[13px] text-tinta-3">SETUP · {feitas}/{etapas.length} complete</p>
      <h1 className="mt-1 text-[28px] font-semibold leading-tight">Set up your prospector</h1>
      <p className="mt-2 max-w-[70ch] text-[14px] text-tinta-3">
        Six short steps. Everything can be changed later in Settings. Your QR is already built in, so payments work from step two.
      </p>

      <div className="mt-7 flex flex-col gap-3">
        <Etapa n={1} titulo="Your brand and login" descricao="The name your team sees in the menu and on sign-in. Your login email is also changed here." pronto={estado.identidade}>
          <Form acao={salvarIdentidade} className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Product name"><input name="produto" className="campo" defaultValue={estado.produto} maxLength={40} required /></Campo>
            <Campo rotulo="Your name"><input name="nome" className="campo" defaultValue={eu.nome} required /></Campo>
            <Campo rotulo="Admin email"><input name="email" type="email" className="campo" defaultValue={eu.email} required /></Campo>
            <div className="flex items-end"><Enviar className="btn btn-acao w-full">Save and continue</Enviar></div>
          </Form>
        </Etapa>

        <Etapa n={2} titulo="GCash payments" descricao="Your QR image is already live on every payment link. Add a number so buyers can also send money manually — optional." pronto={estado.gcash}>
          <Form acao={salvarGcash} className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="GCash number" dica="Optional: shown with a Copy button."><input name="numero" className="campo" placeholder="0917 894 ####" /></Campo>
            <Campo rotulo="Account name" dica="Optional: shown under the number."><input name="nome" className="campo" placeholder="Name on GCash" /></Campo>
            <div className="sm:col-span-2 flex justify-end"><Enviar className="btn btn-acao">Save payment details</Enviar></div>
          </Form>
        </Etapa>

        <Etapa n={3} titulo="WhatsApp QR" descricao="Link your existing WhatsApp with a QR scan. We use the Baileys connector, shown here as WhatsApp QR." pronto={whatsapp}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] text-tinta-3">Open Connections → WhatsApp, choose WhatsApp QR, and scan the code with your phone.</p>
            <Link href="/conexoes?g=whatsapp" className="btn btn-linha">Open WhatsApp setup</Link>
          </div>
        </Etapa>

        <Etapa n={4} titulo="Maps search" descricao="Finds businesses on Google Maps with a real browser. No API key needed." pronto={maps}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] text-tinta-3">Open Connections → Maps search to check the local search service.</p>
            <Link href="/conexoes?g=rastro" className="btn btn-linha">Open Maps search setup</Link>
          </div>
        </Etapa>

        <Etapa n={5} titulo="First target" descricao="Where the first search should look. You can change this any time and run more searches later." pronto={!!estado.alvo}>
          <Form acao={salvarAlvo} className="flex flex-wrap items-end gap-3">
            <Campo rotulo="Business type and city" dica="Example: restaurants, cafés and resorts in San Vicente, Palawan"><input name="alvo" className="campo min-w-[260px] flex-1" defaultValue={estado.alvo} required /></Campo>
            <Enviar className="btn btn-acao">Save target</Enviar>
          </Form>
        </Etapa>

        <Etapa n={6} titulo="Start prospecting" descricao={`Everything is ready. You have ${total} businesses in the pipeline so far.`} pronto={estado.concluido}>
          <Form acao={concluirOnboarding}><Enviar className="btn btn-acao btn-lg">Finish setup and open dashboard</Enviar></Form>
        </Etapa>
      </div>
    </div>
  );
}

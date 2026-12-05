import { redirect } from "next/navigation";

import { instalar } from "@/acoes/acesso";
import { Enviar, Form } from "@/components/cliente";
import { TelaAcesso } from "@/components/tela-acesso";
import { Campo } from "@/components/ui";
import { instalado } from "@/lib/config";
import { ehSqlite } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Setup" };

export default async function Instalar() {
  if (await instalado()) redirect("/entrar");
  return (
    <TelaAcesso nomeSistema="MerQato Prospector" titulo="Create your account" sub={<>Create your administrator account. Connect GCash, WhatsApp, business search and email later in Settings.</>}>
      <Form acao={instalar} className="flex flex-col gap-4">
        <Campo rotulo="Your name">
          <input name="nome" className="campo" autoComplete="name" required />
        </Campo>
        <Campo rotulo="Login email">
          <input name="email" type="email" className="campo" autoComplete="email" required />
        </Campo>
        <Campo rotulo="Password" dica="At least 8 characters.">
          <input name="senha" type="password" className="campo" autoComplete="new-password" minLength={8} required />
        </Campo>
        <Campo rotulo="Product name" dica="Shown in the menu and emails. You can change it later.">
          <input name="sistema" className="campo" defaultValue="MerQato Prospector" maxLength={40} />
        </Campo>
        <Enviar className="btn btn-acao btn-lg mt-2">Create account and continue</Enviar>
        <p className="text-[13px] text-tinta-3">
          Database: {ehSqlite() ? "Local SQLite." : "Postgres (DATABASE_URL)."} See the README to change database settings.
        </p>
      </Form>
    </TelaAcesso>
  );
}

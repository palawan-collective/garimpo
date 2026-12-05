import Link from "next/link";

import { pedirNovaSenha } from "@/acoes/acesso";
import { Enviar, Form } from "@/components/cliente";
import { TelaAcesso } from "@/components/tela-acesso";
import { Campo } from "@/components/ui";
import { configGeral } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata = { title: "Forgot password" };

export default async function Esqueci() {
  const { nomeSistema } = await configGeral();
  return (
    <TelaAcesso nomeSistema={nomeSistema} titulo="Reset password" sub="We will send a reset link to your email. If email is not configured, the link appears in the server terminal.">
      <Form acao={pedirNovaSenha} className="flex flex-col gap-4">
        <Campo rotulo="Account email">
          <input name="email" type="email" className="campo" autoComplete="email" required autoFocus />
        </Campo>
        <Enviar className="btn btn-acao btn-lg mt-2">Send reset link</Enviar>
        <Link href="/entrar" className="link self-start text-[14px]">
          Back to sign in
        </Link>
      </Form>
    </TelaAcesso>
  );
}

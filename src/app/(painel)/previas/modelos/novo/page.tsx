import { criarModelo } from "@/acoes/material";
import { Enviar, Form } from "@/components/cliente";
import { ImportarHtml } from "@/components/importar-html";
import { Cabecalho, Campo } from "@/components/ui";

export const metadata = { title: "Import template" };

export default function NovoModelo() {
  return (
    <>
      <Cabecalho titulo="Import template" voltar={{ href: "/previas", texto: "Previews & templates" }} sub="Use a single HTML file with embedded CSS and HTTPS image links. Choose the dynamic variables on the next screen." />
      <Form acao={criarModelo} className="caixa max-w-[760px] p-5">
        <div className="flex flex-col gap-5">
          <Campo rotulo="Template name">
            <input name="nome" className="campo" placeholder="Example: Clinic, light theme" required />
          </Campo>
          <ImportarHtml />
          <div>
            <Enviar>Import and select variables</Enviar>
          </div>
        </div>
      </Form>
    </>
  );
}

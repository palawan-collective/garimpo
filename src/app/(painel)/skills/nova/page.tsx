import { salvarSkillPainel } from "@/acoes/material";
import { Enviar, Form } from "@/components/cliente";
import { Cabecalho, Campo } from "@/components/ui";

export const metadata = { title: "New skill" };

const MODELO = `---
name: my-skill
description: When the agent should use this skill, in one sentence.
---

# My skill

## What to do
1. ...

## What to avoid
- ...
`;

export default function NovaSkill() {
  return (
    <>
      <Cabecalho titulo="New skill" voltar={{ href: "/skills", texto: "Skills" }} />
      <Form acao={salvarSkillPainel.bind(null, null)} className="caixa flex flex-col gap-3 p-5">
        <Campo rotulo="Name (URL slug)" dica="Example: clinic-outreach">
          <input name="slug" className="campo num" required />
        </Campo>
        <Campo rotulo="SKILL.md">
          <textarea name="conteudo" defaultValue={MODELO} rows={22} className="campo num text-[13px]" spellCheck={false} />
        </Campo>
        <div>
          <Enviar>Create skill</Enviar>
        </div>
      </Form>
    </>
  );
}

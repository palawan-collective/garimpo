import { novoUsuario, removerUsuario, salvarConta, salvarSistema, trocarSenha } from "@/acoes/material";
import { Confirmar, Enviar, Form } from "@/components/cliente";
import { Expansivel, Gaveta } from "@/components/gaveta";
import { Avatar, Cabecalho, Campo } from "@/components/ui";
import { configGeral } from "@/lib/config";
import { db, ehSqlite } from "@/lib/db";
import { exigirUsuario } from "@/lib/sessao";

export const metadata = { title: "Account & settings" };

export default async function Conta() {
  const eu = await exigirUsuario();
  const [geral, usuarios] = await Promise.all([configGeral(), db.usuario.findMany({ orderBy: { criadoEm: "asc" }, select: { id: true, nome: true, email: true } })]);
  return (
    <div className="max-w-[860px]">
      <Cabecalho sobre="Settings" titulo="Account & settings" />

      <section className="caixa mb-8 flex items-center gap-4 p-5">
        <Avatar nome={eu.nome} tamanho={56} />
        <div className="min-w-0">
          <p className="display text-[20px]">{eu.nome}</p>
          <p className="truncate text-[14px] text-tinta-3">{eu.email}</p>
        </div>
      </section>

      <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-tinta-3">Your account</h2>
      <div className="flex flex-col gap-3">
        <Expansivel icone="usuario" titulo="Name and email" resumo={`${eu.nome} · ${eu.email}`}>
          <Form acao={salvarConta} fecharAoSalvar className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Name">
              <input name="nome" defaultValue={eu.nome} className="campo" />
            </Campo>
            <Campo rotulo="Login email">
              <input name="email" type="email" defaultValue={eu.email} className="campo" />
            </Campo>
            <div className="sm:col-span-2">
              <Enviar>Save</Enviar>
            </div>
          </Form>
        </Expansivel>
        <Expansivel icone="cadeado" titulo="Password" resumo="Changing your password signs you out of other active sessions." acao="Change">
          <Form acao={trocarSenha} limparAoSalvar className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Current password">
              <input name="atual" type="password" className="campo" autoComplete="current-password" />
            </Campo>
            <Campo rotulo="New password" dica="At least 8 characters.">
              <input name="nova" type="password" className="campo" autoComplete="new-password" minLength={8} />
            </Campo>
            <div className="sm:col-span-2">
              <Enviar>Change password</Enviar>
            </div>
          </Form>
        </Expansivel>
      </div>

      <h2 className="mb-3 mt-10 text-[13px] font-semibold uppercase tracking-[0.08em] text-tinta-3">System</h2>
      <div className="flex flex-col gap-3">
        <Expansivel icone="brilho" titulo="Name and public URL" resumo={`${geral.nomeSistema} · ${geral.appUrl || "Automatically detected URL"}`}>
          <Form acao={salvarSistema} fecharAoSalvar className="flex flex-col gap-4">
            <Campo rotulo="Product name" dica="Shown in the menu, sign-in screen and emails.">
              <input name="nomeSistema" defaultValue={geral.nomeSistema} className="campo" />
            </Campo>
            <Campo rotulo="Public URL" dica="Used for preview links, payment links and webhooks.">
              <input name="appUrl" defaultValue={geral.appUrl} className="campo num text-[14px]" placeholder="https://your-domain.com" />
            </Campo>
            <Campo rotulo="Preview lifetime (days)">
              <input name="validade" type="number" min={1} max={365} defaultValue={geral.validadePreviaDias} className="campo num w-32" />
            </Campo>
            <div>
              <Enviar>Save</Enviar>
            </div>
          </Form>
        </Expansivel>
        <div className="caixa flex items-center gap-3.5 px-5 py-4">
          <span className="icone-chip icone-chip-sm">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <ellipse cx="12" cy="5" rx="8" ry="3" />
              <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <p className="display text-[16px]">Database</p>
            <p className="text-[13px] text-tinta-3">{ehSqlite() ? "Local SQLite database in dados/." : "Postgres."} To change it, update DATABASE_URL in .env and run npm run db.</p>
          </div>
        </div>
      </div>

      <div className="mb-3 mt-10 flex items-center justify-between">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-tinta-3">Dashboard users</h2>
        <Gaveta rotulo="Add user" botao="btn btn-linha btn-sm" icone="mais" titulo="Add user" descricao="This user can sign in and access the entire dashboard.">
          <Form acao={novoUsuario} fecharAoSalvar className="flex flex-col gap-4">
            <Campo rotulo="Name">
              <input name="nome" className="campo" />
            </Campo>
            <Campo rotulo="Email">
              <input name="email" type="email" className="campo" />
            </Campo>
            <Campo rotulo="Initial password">
              <input name="senha" type="password" className="campo" autoComplete="new-password" />
            </Campo>
            <Enviar className="btn btn-acao btn-lg">Add user</Enviar>
          </Form>
        </Gaveta>
      </div>
      <ul className="caixa divide-y divide-linha">
        {usuarios.map((u) => (
          <li key={u.id} className="flex items-center gap-3.5 px-5 py-3.5">
            <Avatar nome={u.nome} tamanho={36} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{u.nome}</span>
              <span className="block truncate text-[13px] text-tinta-3">{u.email}</span>
            </span>
            {u.id === eu.id ? (
              <span className="selo">You</span>
            ) : (
              <form action={removerUsuario.bind(null, u.id)}>
                <Confirmar>Remove</Confirmar>
              </form>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

"use server";

import { revalidatePath } from "next/cache";

import type { Resultado } from "@/components/cliente";
import { GRUPOS, provedor, type GrupoId } from "@/lib/catalogo";
import { apagarIntegracao, definirAtivo, integracao, marcarPasso, salvarIntegracao, type Valores } from "@/lib/config";
import { exigirUsuario } from "@/lib/sessao";
import { testarIntegracao } from "@/lib/testes";

function validar(g: string, p: string): asserts g is GrupoId {
  if (!GRUPOS.some((x) => x.id === g) || !provedor(g as GrupoId, p)) throw new Error("Unknown integration.");
}

export async function salvarConexao(g: string, p: string, _: Resultado, f: FormData): Promise<Resultado> {
  const u = await exigirUsuario();
  validar(g, p);
  const def = provedor(g, p)!;
  const valores: Valores = {};
  for (const c of def.campos) valores[c.id] = c.tipo === "booleano" ? f.get(c.id) === "on" : String(f.get(c.id) ?? "");
  if (g === "checkout" && p === "gcash_manual") {
    const file = f.get("gcashQrFile");
    if (file instanceof File && file.size > 0) {
      if (file.size > 512 * 1024) return { ok: false, mensagem: "QR image must be 512 KB or smaller." };
      const bytes = Buffer.from(await file.arrayBuffer());
      const png = bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
      const jpg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
      if (!png && !jpg) return { ok: false, mensagem: "Choose a PNG or JPEG image." };
      valores.qrUrl = `data:image/${png ? "png" : "jpeg"};base64,${bytes.toString("base64")}`;
    } else if (f.get("removeGcashQr") === "on") {
      valores.qrUrl = "";
    } else if (!String(valores.qrUrl ?? "").trim()) {
      const current = await integracao("checkout", "gcash_manual");
      valores.qrUrl = String(current?.qrUrl ?? "");
    } else if (!/^https:\/\//i.test(String(valores.qrUrl))) {
      return { ok: false, mensagem: "Use an HTTPS image URL or upload a PNG/JPEG." };
    }
  }
  const faltando = def.campos.filter((c) => !c.opcional && !c.secreto && c.tipo !== "booleano" && !String(valores[c.id]).trim());
  if (faltando.length) return { ok: false, mensagem: `Required fields: ${faltando.map((c) => c.rotulo).join(", ")}.` };
  await salvarIntegracao(g, p, valores);
  await definirAtivo(g, p);
  await marcarPasso(g);
  revalidatePath("/", "layout");
  const teste = await testarIntegracao(g, p, u.email);
  const proximo = f.get("proximo");
  return { ok: teste.ok, mensagem: `Saved and enabled. ${teste.mensagem}`, ir: teste.ok && typeof proximo === "string" && proximo ? proximo : undefined };
}

export async function testarConexao(g: string, p: string): Promise<Resultado> {
  const u = await exigirUsuario();
  validar(g, p);
  return testarIntegracao(g, p, u.email);
}

export async function ativarConexao(g: string, p: string) {
  await exigirUsuario();
  validar(g, p);
  await definirAtivo(g, p);
  revalidatePath("/", "layout");
}

export async function removerConexao(g: string, p: string) {
  await exigirUsuario();
  validar(g, p);
  await apagarIntegracao(g, p);
  revalidatePath("/", "layout");
}

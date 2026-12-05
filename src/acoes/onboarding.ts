"use server";

import { revalidatePath } from "next/cache";

import type { Resultado } from "@/components/cliente";

import { definirAtivo, integracao, salvarGeral, salvarIntegracao } from "@/lib/config";
import { db } from "@/lib/db";
import { exigirUsuario } from "@/lib/sessao";

type EstadoOnboarding = {
  produto: string;
  identidade: boolean;
  gcash: boolean;
  alvo: string;
  concluido: boolean;
};

const PADRAO: EstadoOnboarding = {
  produto: "MerQato Prospector",
  identidade: false,
  gcash: false,
  alvo: "",
  concluido: false,
};

export async function estadoOnboarding(): Promise<EstadoOnboarding> {
  const linha = await db.config.findUnique({ where: { chave: "onboarding" } });
  if (!linha) return PADRAO;
  try {
    return { ...PADRAO, ...JSON.parse(linha.valor) };
  } catch {
    return PADRAO;
  }
}

async function gravar(e: EstadoOnboarding) {
  await db.config.upsert({
    where: { chave: "onboarding" },
    update: { valor: JSON.stringify(e) },
    create: { chave: "onboarding", valor: JSON.stringify(e) },
  });
  revalidatePath("/");
  revalidatePath("/onboarding");
}

export async function salvarIdentidade(_: Resultado, fd: FormData): Promise<Resultado> {
  const eu = await exigirUsuario();
  const nome = String(fd.get("nome") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const produto = String(fd.get("produto") ?? "").trim() || PADRAO.produto;
  if (!nome || !email) throw new Error("Name and email are required.");
  await db.usuario.update({ where: { id: eu.id }, data: { nome, email } });
  await salvarGeral({ nomeSistema: produto });
  await gravar({ ...(await estadoOnboarding()), produto, identidade: true });
  return { ok: true, mensagem: "Brand and login saved." };
}

export async function salvarGcash(_: Resultado, fd: FormData): Promise<Resultado> {
  await exigirUsuario();
  const existing = await integracao("checkout", "gcash_manual");
  const numero = String(fd.get("numero") ?? "").trim();
  const nome = String(fd.get("nome") ?? "").trim();
  await salvarIntegracao("checkout", "gcash_manual", { numero, nome, qrUrl: String(existing?.qrUrl ?? "") });
  await definirAtivo("checkout", "gcash_manual");
  await gravar({ ...(await estadoOnboarding()), gcash: true });
  return { ok: true, mensagem: "Payment preferences saved. Upload your QR in Integrations." };
}

export async function salvarAlvo(_: Resultado, fd: FormData): Promise<Resultado> {
  await exigirUsuario();
  const alvo = String(fd.get("alvo") ?? "").trim();
  if (!alvo) throw new Error("Choose a first target.");
  await gravar({ ...(await estadoOnboarding()), alvo });
  return { ok: true, mensagem: "First target saved." };
}

export async function concluirOnboarding(): Promise<Resultado> {
  await exigirUsuario();
  await gravar({ ...(await estadoOnboarding()), concluido: true });
  return { ok: true, ir: "/" };
}

/** Colunas da esteira, na ordem. Compartilhado entre servidor e tela. */
export const ETAPAS = [
  { id: "ENCONTRADO", nome: "Found", dica: "Found through business search, the API, or manual entry" },
  { id: "PREVIA_PRONTA", nome: "Preview ready", dica: "Generated website awaiting delivery" },
  { id: "CONTATADO", nome: "Contacted", dica: "Received the first message" },
  { id: "RESPONDEU", nome: "Replied", dica: "A person replied" },
  { id: "FECHADO", nome: "Closed", dica: "Paid or closed a deal" },
  { id: "DESCARTADO", nome: "Discarded", dica: "Removed from the pipeline" },
] as const;

export type Etapa = (typeof ETAPAS)[number]["id"];
export const NOME_ETAPA = Object.fromEntries(ETAPAS.map((e) => [e.id, e.nome])) as Record<Etapa, string>;
export const ehEtapa = (v: unknown): v is Etapa => typeof v === "string" && ETAPAS.some((e) => e.id === v);
export const ordemEtapa = (e: string) => ETAPAS.findIndex((x) => x.id === e);

export const MOTIVOS = [
  { id: "nao_respondeu", nome: "No response" },
  { id: "sem_interesse", nome: "Not interested" },
  { id: "sem_whatsapp", nome: "No WhatsApp" },
  { id: "fora_do_perfil", nome: "Not a match" },
  { id: "outro", nome: "Other" },
] as const;
export type Motivo = (typeof MOTIVOS)[number]["id"];
export const NOME_MOTIVO = Object.fromEntries(MOTIVOS.map((m) => [m.id, m.nome])) as Record<Motivo, string>;
export const ehMotivo = (v: unknown): v is Motivo => typeof v === "string" && MOTIVOS.some((m) => m.id === v);

export const AGENTES: Record<string, string> = {
  RASTRO: "Business search",
  PREVIAS: "Previews",
  CONVERSA: "Conversation",
  CHECKOUT: "Checkout",
  VOCE: "You",
  AGENTE: "Agent",
};

export const brl = (centavos: number | null | undefined) =>
  ((centavos ?? 0) / 100).toLocaleString("en-PH", { style: "currency", currency: "PHP" });


/** Currency shown for each checkout provider; BRL for the Brazilian ones. */
export const MOEDA_PROVEDOR: Record<string, string> = { gcash_manual: "PHP" };

export const formatarCentavos = (centavos: number | null | undefined, provedor?: string | null) => {
  const moeda = (provedor && MOEDA_PROVEDOR[provedor]) || "BRL";
  const local = moeda === "PHP" ? "en-PH" : moeda === "USD" ? "en-US" : "pt-BR";
  return new Intl.NumberFormat(local, { style: "currency", currency: moeda }).format((centavos ?? 0) / 100);
};

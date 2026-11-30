"use client";

import { useEffect } from "react";

/** Our English layer over the upstream Portuguese UI. Runs on every render. */
const MAP: Record<string, string> = {
  "Garimpo": "Palawan Prospector",
  "Visão geral": "Overview",
  "Operação": "Operations",
  "Esteira": "Pipeline",
  "Rastro": "Maps search",
  "Conversas": "Conversations",
  "Material": "Content",
  "Prévias e modelos": "Previews & templates",
  "Skills dos agentes": "Agent skills",
  "Lista negra": "Blacklist",
  "Dinheiro": "Money",
  "Cobranças": "Payments",
  "Sistema": "Settings",
  "Comunidade": "Community",
  "Conta e sistema": "Account & settings",
  "API e chaves": "API & keys",
  "Conexões": "Connections",
  "Pedágio": "Community",
  "Entrar": "Sign in",
  "E-mail": "Email",
  "Senha": "Password",
  "Esqueci a senha": "Forgot password",
  "Sair": "Sign out",
  "Pagamento": "Payment",
  "Pagamento confirmado": "Payment confirmed",
  "Obrigado! Pode fechar esta página.": "Thank you! You can close this page.",
  "Para ": "For ",
  "Este link venceu": "This link expired",
  "foi cancelado": "was cancelled",
  "Peça um novo para quem enviou o link.": "Ask the sender for a new link.",
  "Pagar com cartão": "Pay by card",
  "Ir para o pagamento": "Go to payment",
  "Link sem forma de pagamento. Avise quem enviou.": "This link has no payment method. Contact the sender.",
  "Copiar código Pix": "Copy Pix code",
  "Recebido": "Received",
  "Em aberto": "Outstanding",
  "Viram pagamento": "Converted to payment",
  "dos links criados": "of links created",
  "pagamento": "payment",
  "pagamentos": "payments",
  "link no ar": "live link",
  "links no ar": "live links",
  "Nenhuma cobrança ainda": "No payments yet",
  "Novo link": "New link",
  "Novo link de pagamento": "New payment link",
  "Gerar link": "Create link",
  "O que está cobrando": "What are you charging for",
  "Valor": "Amount",
  "Vale por (dias)": "Valid for (days)",
  "Nome do cliente": "Customer name",
  "E-mail do cliente": "Customer email",
  "Descrição": "Description",
  "Ligar checkout": "Connect checkout",
  "Marcar paga": "Mark paid",
  "Cancelar": "Cancel",
  "Copiar link": "Copy link",
  "Aguardando": "Pending",
  "Processando": "Processing",
  "Paga": "Paid",
  "Vencida": "Expired",
  "Cancelada": "Cancelled",
  "Salvar": "Save",
  "Configurar": "Set up",
  "Editar": "Edit",
  "Remover": "Remove",
  "Buscar": "Search",
  "Cidade": "City",
  "Nome": "Name",
  "Status": "Status",
  "Criado": "Created",
  "Ações": "Actions",
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function traduzir(s: string) {
  let out = s;
  for (const [pt, en] of Object.entries(MAP)) out = out.replace(new RegExp(esc(pt), "g"), en);
  return out;
}

export function Tradutor() {
  useEffect(() => {
    const feitos = new WeakSet<Text>();
    const aplicar = () => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let no: Node | null;
      while ((no = walker.nextNode())) {
        const t = no as Text;
        const atual = t.nodeValue;
        if (!atual || feitos.has(t)) continue;
        const novo = traduzir(atual);
        if (novo !== atual) {
          t.nodeValue = novo;
          feitos.add(t);
        }
      }
      document.querySelectorAll("[placeholder],[title],[aria-label]").forEach((el) => {
        for (const attr of ["placeholder", "title", "aria-label"]) {
          const atual = el.getAttribute(attr);
          if (!atual) continue;
          const novo = traduzir(atual);
          if (novo !== atual) el.setAttribute(attr, novo);
        }
      });
    };
    aplicar();
    const obs = new MutationObserver(aplicar);
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => obs.disconnect();
  }, []);
  return null;
}

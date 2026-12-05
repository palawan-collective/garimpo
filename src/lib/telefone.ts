/**
 * Números guardados só com dígitos e código do país (5511987654321).
 * Philippine local mobile and landline numbers use country code 63. Explicit international numbers retain their country code.
 */
export function normalizarNumero(raw: string | null | undefined): string | null {
  const input = (raw ?? "").trim();
  let d = input.replace(/\D/g, "");
  const international = input.startsWith("+") || d.startsWith("00");
  if (d.startsWith("00")) d = d.slice(2);
  if (!international && /^09\d{9}$/.test(d)) d = "63" + d.slice(1);
  else if (!international && /^9\d{9}$/.test(d)) d = "63" + d;
  else if (!international && /^0[2-8]\d{8,9}$/.test(d)) d = "63" + d.slice(1);
  else if (!international && d.length < 11) return null;
  return /^[1-9]\d{7,14}$/.test(d) ? d : null;
}

/** O mesmo celular brasileiro com e sem o nono dígito (o WhatsApp ainda usa os dois). */
export function variantes(raw: string | null | undefined): string[] {
  const d = normalizarNumero(raw);
  if (!d) return [];
  const com9 = d.match(/^55(\d{2})9(\d{8})$/);
  if (com9) return [d, `55${com9[1]}${com9[2]}`];
  const sem9 = d.match(/^55(\d{2})([6-9]\d{7})$/);
  if (sem9) return [d, `55${sem9[1]}9${sem9[2]}`];
  return [d];
}

export function mesmoNumero(a: string | null | undefined, lista: string[]): boolean {
  const alvo = new Set(variantes(a));
  return lista.some((n) => variantes(n).some((v) => alvo.has(v)));
}

export function numeroLegivel(raw: string | null | undefined): string {
  const d = normalizarNumero(raw);
  if (!d) return raw ?? "";
  const ph = d.match(/^63(9\d{2})(\d{3})(\d{4})$/);
  if (ph) return `+63 ${ph[1]} ${ph[2]} ${ph[3]}`;
  const br = d.match(/^55(\d{2})(\d{4,5})(\d{4})$/);
  return br ? `(${br[1]}) ${br[2]}-${br[3]}` : `+${d}`;
}

/** Parece celular? (Fixo brasileiro não tem WhatsApp na maioria das vezes.) */
export function pareceCelular(raw: string | null | undefined): boolean {
  const d = normalizarNumero(raw);
  if (!d) return false;
  if (d.startsWith("63")) return /^639\d{9}$/.test(d);
  if (!d.startsWith("55")) return true;
  return /^55\d{2}9\d{8}$/.test(d);
}

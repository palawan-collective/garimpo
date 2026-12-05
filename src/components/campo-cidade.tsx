"use client";

import { MapPin } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

// Starter suggestions only. Free-text entry supports any city worldwide.
const CAPITAIS = new Set(["Manila|Metro Manila"]);
const GRANDES = new Set(["Quezon City|Metro Manila", "Cebu City|Cebu", "Davao City|Davao del Sur", "Iloilo City|Iloilo", "Puerto Princesa|Palawan"]);
const PH_CITIES = ["Manila|Metro Manila","Quezon City|Metro Manila","Makati|Metro Manila","Taguig|Metro Manila","Pasig|Metro Manila","Parañaque|Metro Manila","Pasay|Metro Manila","Mandaluyong|Metro Manila","Muntinlupa|Metro Manila","Caloocan|Metro Manila","Marikina|Metro Manila","Cebu City|Cebu","Mandaue|Cebu","Lapu-Lapu|Cebu","Davao City|Davao del Sur","Iloilo City|Iloilo","Bacolod|Negros Occidental","Baguio|Benguet","Angeles|Pampanga","Cagayan de Oro|Misamis Oriental","General Santos|South Cotabato","Zamboanga City|Zamboanga del Sur","Puerto Princesa|Palawan","San Vicente|Palawan","Port Barton|Palawan","El Nido|Palawan","Coron|Palawan","Roxas|Palawan","Taytay|Palawan","Aborlan|Palawan","Narra|Palawan","Brooke's Point|Palawan","Balabac|Palawan","Sabang|Palawan","Dumaguete|Negros Oriental","Tagbilaran|Bohol","Tacloban|Leyte","Legazpi|Albay","Naga|Camarines Sur","Batangas City|Batangas","Lipa|Batangas","Antipolo|Rizal","Dasmariñas|Cavite","Calamba|Laguna","Lucena|Quezon","Butuan|Agusan del Norte","Surigao City|Surigao del Norte"];
const carregar = () => Promise.resolve(PH_CITIES);
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/**
 * Philippine starter suggestions with keyboard selection and worldwide free-text entry.
 */
export function CampoCidade({
  name = "cidade",
  valor,
  aoMudar,
  className = "campo",
  placeholder = "City or municipality",
  required,
  semIcone = false,
}: {
  name?: string;
  valor?: string;
  aoMudar?: (v: string) => void;
  className?: string;
  placeholder?: string;
  required?: boolean;
  semIcone?: boolean;
}) {
  const [texto, setTexto] = useState(valor ?? "");
  const [lista, setLista] = useState<string[]>([]);
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const id = useId();
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (valor !== undefined) setTexto(valor);
  }, [valor]);

  const opcoes = useMemo(() => {
    const q = norm(texto.split(",")[0]);
    const uf = texto.includes(",") ? texto.split(",")[1].trim().toUpperCase() : "";
    if (q.length < 2 || !lista.length) return [];
    const comeca: string[] = [];
    const contem: string[] = [];
    for (const c of lista) {
      const [nome, sigla] = c.split("|");
      if (uf && !sigla.startsWith(uf)) continue;
      const n = norm(nome);
      if (n.startsWith(q)) comeca.push(c);
      else if (n.includes(q)) contem.push(c);
    }
    const peso = (c: string) => (norm(c.split("|")[0]) === q ? 0 : CAPITAIS.has(c) ? 1 : GRANDES.has(c) ? 2 : 3);
    comeca.sort((a, b) => peso(a) - peso(b) || a.length - b.length);
    return [...comeca, ...contem].slice(0, 8);
  }, [texto, lista]);

  const escolher = (c: string) => {
    const [nome, uf] = c.split("|");
    const v = `${nome}, ${uf}`;
    setTexto(v);
    aoMudar?.(v);
    setAberto(false);
  };

  useEffect(() => {
    const fora = (e: MouseEvent) => !caixa.current?.contains(e.target as Node) && setAberto(false);
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, []);

  const mostrar = aberto && opcoes.length > 0;
  return (
    <div ref={caixa} className="relative w-full">
      <input
        name={name}
        value={texto}
        required={required}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={mostrar}
        aria-controls={id}
        aria-autocomplete="list"
        aria-activedescendant={mostrar ? `${id}-${ativo}` : undefined}
        className={`${className} focus-visible:outline-none`}
        onFocus={() => {
          void carregar().then(setLista);
          setAberto(true);
        }}
        onChange={(e) => {
          setTexto(e.target.value);
          aoMudar?.(e.target.value);
          setAtivo(0);
          setAberto(true);
        }}
        onKeyDown={(e) => {
          if (!mostrar) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setAtivo((a) => (a + 1) % opcoes.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setAtivo((a) => (a - 1 + opcoes.length) % opcoes.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            escolher(opcoes[ativo]);
          } else if (e.key === "Escape") setAberto(false);
        }}
      />
      {mostrar && (
        <ul id={id} role="listbox" className="entra absolute left-0 right-0 top-[calc(100%+8px)] z-40 max-h-[320px] overflow-y-auto rounded-[14px] border border-linha bg-superficie p-1.5 shadow-[var(--sombra-alta)]">
          {opcoes.map((c, i) => {
            const [nome, uf] = c.split("|");
            return (
              <li
                key={c}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === ativo}
                onMouseDown={(e) => {
                  e.preventDefault();
                  escolher(c);
                }}
                onMouseEnter={() => setAtivo(i)}
                className={`flex cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2.5 text-[15px] ${i === ativo ? "bg-rebaixo" : ""}`}
              >
                {!semIcone && <MapPin className="h-4 w-4 shrink-0 text-tinta-3" />}
                <span className="min-w-0 flex-1 truncate text-tinta">{nome}</span>
                <span className="num rounded-md bg-rebaixo px-1.5 text-[12px] text-tinta-3">{uf}</span>
                {CAPITAIS.has(c) && <span className="text-[11px] text-tinta-3">capital</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

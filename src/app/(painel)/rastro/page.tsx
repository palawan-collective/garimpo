import Link from "next/link";

import { BuscaRastro } from "@/components/busca-rastro";
import { ativo } from "@/lib/config";
import { db } from "@/lib/db";

export const metadata = { title: "Business search" };

export default async function Rastro() {
  const [cfg, achados] = await Promise.all([ativo("rastro"), db.negocio.count({ where: { origem: "rastro" } })]);
  return (
    <>
      <header className="mb-8 max-w-[720px]">
        <p className="sobrelinha mb-2">Operations</p>
        <h1 className="text-[34px] leading-[1.02] sm:text-[44px]">Which businesses are you looking for?</h1>
        <p className="mt-3 text-[16px] text-tinta-3">
          Search Google Maps for prospective businesses. Prioritize relevant businesses without websites.
          {achados > 0 && <> Already added <b className="font-semibold text-tinta">{achados}</b> to the pipeline.</>}
        </p>
      </header>
      {!cfg && (
        <div className="mb-6 rounded-[14px] border border-alerta/30 bg-alerta-suave px-5 py-4 text-[14px] text-alerta">
          Business search is not connected.{" "}
          <Link href="/conexoes?g=rastro" className="link text-alerta">
            Configure integrations
          </Link>
          .
        </div>
      )}
      <BuscaRastro />
    </>
  );
}

import { Cabecalho, Caixa } from "@/components/ui";

export const metadata = { title: "About & support" };

export default function Pedagio() {
  return (
    <>
      <Cabecalho sobre="MerQato Digital" titulo="About MerQato Prospector" sub="Find businesses, manage leads and build lasting customer relationships." />
      <div className="grid gap-5 sm:grid-cols-2">
        <Caixa titulo="Product support">
          <p className="text-[14px] text-tinta-2">Maintained by Palawan Collective / MerQato Digital.</p>
          <a className="link mt-3 block" href="https://merqato.digital" target="_blank" rel="noreferrer">Visit MerQato Digital</a>
          <a className="link mt-2 block" href="mailto:agent@merqato.digital">Contact support</a>
        </Caixa>
        <Caixa titulo="Open-source attribution">
          <p className="text-[14px] text-tinta-2">Adapted from Garimpo by Matheus Mongarde under the MIT license.</p>
          <a className="link mt-3 block" href="https://github.com/matheusmongarde/garimpo" target="_blank" rel="noreferrer">Original project</a>
        </Caixa>
      </div>
    </>
  );
}

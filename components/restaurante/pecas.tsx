// Peças pequenas das telas do restaurante.
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export function Titulo({ titulo, subtitulo, acao }: { titulo: string; subtitulo: string; acao?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4 print:hidden">
      <div>
        <h1 className="text-2xl font-semibold">{titulo}</h1>
        <p className="mt-0.5 text-sm text-cinza">{subtitulo}</p>
      </div>
      {acao}
    </div>
  );
}

export function Cartao({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-cinza-linha bg-white p-5 ${className}`}>{children}</section>;
}

export function Indicador({ rotulo, valor, detalhe }: { rotulo: string; valor: ReactNode; detalhe?: ReactNode }) {
  return (
    <Cartao className="p-4">
      <p className="text-xs text-cinza">{rotulo}</p>
      <p className="mt-1 text-2xl font-semibold">{valor}</p>
      {detalhe && <p className="mt-0.5 text-xs text-cinza">{detalhe}</p>}
    </Cartao>
  );
}

export function IconeIA({ tamanho = 36 }: { tamanho?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-roxo-claro text-roxo" style={{ width: tamanho, height: tamanho }}>
      <Sparkles size={tamanho * 0.45} />
    </span>
  );
}

// Selo que diz de onde veio um texto: IA ou texto padrão (quando a IA falhou).
export function SeloOrigem({ usouFallback }: { usouFallback: boolean }) {
  return usouFallback ? (
    <span className="rounded-full bg-amarelo-claro px-2 py-0.5 text-[11px] font-medium text-[#8a6100]">Texto padrão (IA indisponível)</span>
  ) : (
    <span className="rounded-full bg-roxo-claro px-2 py-0.5 text-[11px] font-medium text-roxo">Escrito pela IA e conferido</span>
  );
}

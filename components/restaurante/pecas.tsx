// Peças pequenas das telas do restaurante.
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { RoteiroRestaurante } from "./roteiro";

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

// Página com conteúdo à esquerda e bastidores à direita (no celular, embaixo).
export function ComBastidores({ children, bastidores }: { children: ReactNode; bastidores: ReactNode }) {
  return (
    <div className="flex flex-col xl:flex-row">
      <main className="min-w-0 flex-1 px-4 py-5 md:px-8 md:py-7 print:p-0">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
      {bastidores}
    </div>
  );
}

export function Carregando() {
  return <div className="flex items-center justify-center pt-20 text-sm text-cinza">Carregando...</div>;
}

export function PainelBastidores({ children }: { children: ReactNode }) {
  return (
    <aside className="w-full shrink-0 space-y-3 bg-zinc-100 p-4 text-xs text-zinc-700 xl:w-80 print:hidden">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Bastidores</p>
      <RoteiroRestaurante />
      {children}
    </aside>
  );
}

// Uma decisão do sistema, no mesmo formato dos bastidores do cliente.
export function DecisaoRestaurante({ etiqueta, tom, children }: { etiqueta: string; tom: "regra" | "ia" | "falha" | "dado"; children: ReactNode }) {
  const cor = { regra: "bg-sky-100 text-sky-800", ia: "bg-violet-100 text-violet-800", falha: "bg-rose-100 text-rose-800", dado: "bg-zinc-200 text-zinc-700" }[tom];
  return (
    <div className="rounded-xl bg-white p-4">
      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${cor}`}>{etiqueta}</span>
      <div className="mt-2 leading-relaxed">{children}</div>
    </div>
  );
}

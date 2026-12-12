"use client";
// Partes do painel "Bastidores" que precisam do navegador: o roteiro que se fecha e a folha
// do celular de verdade. Nada disso aparece dentro da moldura do celular.
import { Compass, X } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

const CHAVE = "roteiro_fechado";
const assinar = (f: () => void) => {
  window.addEventListener("roteiro", f);
  return () => window.removeEventListener("roteiro", f);
};

export function Roteiro({ numero, total, faca, repare }: { numero: number; total: number; faca: string; repare: string }) {
  const fechado = useSyncExternalStore(assinar, () => localStorage.getItem(CHAVE) === "1", () => false);
  const mudar = (v: boolean) => {
    if (v) localStorage.setItem(CHAVE, "1");
    else localStorage.removeItem(CHAVE);
    window.dispatchEvent(new Event("roteiro"));
  };
  if (fechado)
    return (
      <button onClick={() => mudar(false)} className="flex w-full items-center gap-2 rounded-xl bg-white p-3 font-semibold">
        <Compass size={15} className="text-amber-600" /> Mostrar o roteiro guiado
      </button>
    );
  return (
    <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-4">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-700">
          <Compass size={13} /> Roteiro guiado · passo {numero} de {total}
        </p>
        <button onClick={() => mudar(true)} aria-label="Fechar o roteiro" className="text-amber-700">
          <X size={14} />
        </button>
      </div>
      <p className="mt-2 leading-snug">
        <b>Faça:</b> {faca}
      </p>
      <p className="mt-1.5 leading-snug text-zinc-600">
        <b className="text-zinc-800">Repare:</b> {repare}
      </p>
    </div>
  );
}

// No celular de verdade (tela pequena), os bastidores viram um botão flutuante que abre uma folha.
export function FolhaBastidores({ children }: { children: ReactNode }) {
  // Guarda em que página a folha foi aberta: quando um atalho muda a página, ela fecha sozinha.
  const pagina = usePathname() + "?" + useSearchParams().toString();
  const [abertaEm, setAbertaEm] = useState<string | null>(null);
  const aberta = abertaEm === pagina;
  const setAberta = (v: boolean) => setAbertaEm(v ? pagina : null);
  return (
    <>
      <button
        onClick={() => setAberta(true)}
        className="fixed right-0 top-1/2 z-40 -translate-y-1/2 rounded-l-xl bg-zinc-900 px-2 py-3 text-xs font-semibold text-white shadow-lg [writing-mode:vertical-rl] lg:hidden"
      >
        Bastidores
      </button>
      {aberta && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/40 lg:hidden" onClick={() => setAberta(false)}>
          <div className="max-h-[85dvh] w-full overflow-y-auto rounded-t-2xl bg-[#ececec] p-3" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setAberta(false)} className="mb-2 ml-auto flex rounded-full bg-white p-1.5" aria-label="Fechar">
              <X size={16} />
            </button>
            {children}
          </div>
        </div>
      )}
    </>
  );
}

// Botão de atalho que mostra "..." enquanto a ação roda.
export function BotaoAtalho({ children, className = "", name, value }: { children: ReactNode; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      name={name}
      value={value}
      disabled={pending}
      className={`flex w-full items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-left hover:bg-zinc-50 disabled:opacity-50 ${className}`}
    >
      {children}
      {pending && <span className="ml-auto text-zinc-400">...</span>}
    </button>
  );
}

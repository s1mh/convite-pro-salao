"use client";
import { Printer, RefreshCw } from "lucide-react";
import { useTransition } from "react";
import { gerarMateriaisDeNovo } from "@/app/restaurante/acoes";

export function BotaoImprimir() {
  return (
    <button onClick={() => window.print()} className="flex items-center gap-1.5 rounded-lg border border-cinza-linha bg-white px-4 py-2.5 text-sm font-medium">
      <Printer size={15} /> Imprimir displays das mesas
    </button>
  );
}

export function BotaoGerarDeNovo({ rotulo = "Gerar de novo" }: { rotulo?: string }) {
  const [gerando, gerar] = useTransition();
  return (
    <button
      onClick={() => gerar(() => gerarMateriaisDeNovo())}
      disabled={gerando}
      className="flex items-center gap-1.5 rounded-lg border border-cinza-linha bg-white px-3 py-2 text-sm disabled:opacity-60"
    >
      <RefreshCw size={14} className={gerando ? "animate-spin" : ""} /> {gerando ? "Escrevendo..." : rotulo}
    </button>
  );
}

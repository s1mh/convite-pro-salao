"use client";
// Seletor de quantidade da tela do item, com o botão "Adicionar".
import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { centavos } from "@/lib/formato";

export function AdicionarItem({ loja, item, preco }: { loja: string; item: string; preco: number }) {
  const [qtd, setQtd] = useState(1);
  return (
    <div className="sticky bottom-0 flex items-center gap-3 border-t border-cinza-linha bg-white p-3">
      <div className="flex items-center gap-3 rounded-lg border border-cinza-linha px-3 py-2.5">
        <button onClick={() => setQtd((q) => Math.max(1, q - 1))} aria-label="Menos" className={qtd > 1 ? "text-vermelho" : "text-cinza-medio"}>
          <Minus size={16} />
        </button>
        <span className="w-4 text-center text-sm font-semibold">{qtd}</span>
        <button onClick={() => setQtd((q) => Math.min(9, q + 1))} aria-label="Mais" className="text-vermelho">
          <Plus size={16} />
        </button>
      </div>
      <Link
        href={`/app/sacola?loja=${loja}&item=${item}&qtd=${qtd}`}
        className="flex flex-1 items-center justify-between rounded-lg bg-vermelho px-4 py-3 text-sm font-semibold text-white"
      >
        <span>Adicionar</span>
        <span>{centavos(preco * qtd)}</span>
      </Link>
    </div>
  );
}

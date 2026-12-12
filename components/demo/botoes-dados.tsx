"use client";
import { RotateCcw, Sparkles } from "lucide-react";
import { useState, useTransition } from "react";
import { resetarDemo, simularDemo } from "@/app/demo/acoes";

export function BotoesDados() {
  const [mensagem, setMensagem] = useState<{ ok: boolean; mensagem: string } | null>(null);
  const [simulando, simular] = useTransition();
  const [resetando, resetar] = useTransition();
  const ocupado = simulando || resetando;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          disabled={ocupado}
          onClick={() =>
            simular(async () => {
              setMensagem(null);
              setMensagem(await simularDemo());
            })
          }
          className="flex items-center gap-1.5 rounded-lg bg-vermelho px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          <Sparkles size={15} /> {simulando ? "Simulando 4 semanas..." : "Simular 4 semanas"}
        </button>
        <button
          disabled={ocupado}
          onClick={() => {
            if (!confirm("Resetar apaga tudo o que foi feito na demo (pedidos, convites, check-ins e campanhas), inclusive por outras pessoas testando agora, e volta aos dados iniciais. Continuar?")) return;
            resetar(async () => {
              setMensagem(null);
              setMensagem(await resetarDemo());
            });
          }}
          className="flex items-center gap-1.5 rounded-lg border border-cinza-linha bg-white px-4 py-2.5 text-sm disabled:opacity-60"
        >
          <RotateCcw size={15} /> {resetando ? "Resetando..." : "Resetar dados"}
        </button>
      </div>
      {mensagem && <p className={`mt-2 text-sm ${mensagem.ok ? "text-verde" : "text-vermelho"}`}>{mensagem.mensagem}</p>}
    </div>
  );
}

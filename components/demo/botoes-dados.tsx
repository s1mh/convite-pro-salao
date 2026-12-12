"use client";
import { RotateCcw, Sparkles } from "lucide-react";
import { useState, useTransition } from "react";
import { resetarDemo, simularDemo } from "@/app/demo/acoes";

export function BotoesDados() {
  const [mensagem, setMensagem] = useState<string | null>(null);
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
              const r = await simularDemo();
              setMensagem(`Pronto: ${r.campanhas} campanhas, ${r.convites} convites, ${r.checkins} check-ins e ${r.usos} descontos simulados.`);
            })
          }
          className="flex items-center gap-1.5 rounded-lg bg-vermelho px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          <Sparkles size={15} /> {simulando ? "Simulando 4 semanas..." : "Simular 4 semanas"}
        </button>
        <button
          disabled={ocupado}
          onClick={() => {
            if (!confirm("Resetar apaga tudo o que foi feito na demo (pedidos, convites, check-ins, campanhas e simulação) e volta aos dados iniciais. Continuar?")) return;
            resetar(async () => {
              setMensagem(null);
              await resetarDemo();
              setMensagem("Dados de volta ao início. O relógio voltou para a hora real.");
            });
          }}
          className="flex items-center gap-1.5 rounded-lg border border-cinza-linha bg-white px-4 py-2.5 text-sm disabled:opacity-60"
        >
          <RotateCcw size={15} /> {resetando ? "Resetando..." : "Resetar dados"}
        </button>
      </div>
      {mensagem && <p className="mt-2 text-sm text-verde">{mensagem}</p>}
    </div>
  );
}

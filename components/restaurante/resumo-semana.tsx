"use client";
import { Sparkles } from "lucide-react";
import { useState, useTransition } from "react";
import { resumirMinhaSemana } from "@/app/restaurante/acoes";
import { Cartao, IconeIA, SeloOrigem } from "./pecas";

export function ResumoSemana() {
  const [resumo, setResumo] = useState<Awaited<ReturnType<typeof resumirMinhaSemana>> | null>(null);
  const [carregando, carregar] = useTransition();
  return (
    <Cartao className="flex flex-col gap-4 bg-cinza-claro/60 sm:flex-row">
      <IconeIA />
      <div className="min-w-0 flex-1">
        {resumo ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-cinza">Resumo da semana</p>
              <SeloOrigem usouFallback={resumo.usouFallback} />
            </div>
            <p className="mt-1.5 leading-relaxed">{resumo.resumo}</p>
            <p className="mt-2 text-sm">
              <b>Sugestão:</b> {resumo.sugestao}
            </p>
          </>
        ) : (
          <p className="text-sm text-cinza">O copiloto explica os números da semana em poucas frases. Ele não calcula nada: só lê os números do painel, que o sistema já calculou.</p>
        )}
      </div>
      <button
        onClick={() => carregar(async () => setResumo(await resumirMinhaSemana()))}
        disabled={carregando}
        className="flex h-fit shrink-0 items-center gap-1.5 rounded-lg bg-vermelho px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
      >
        <Sparkles size={15} /> {carregando ? "Resumindo..." : resumo ? "Resumir de novo" : "Resumir minha semana"}
      </button>
    </Cartao>
  );
}

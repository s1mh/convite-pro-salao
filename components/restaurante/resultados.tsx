"use client";
// Botões de cliente da tela de Resultados: simular, apagar e resetar (bastidores)
// e o resumo semanal da IA (7.4).
import { Database, Eraser, Play, RotateCcw, Sparkles } from "lucide-react";
import { useState, useTransition } from "react";
import { apagarSimulacao, resetarTodosOsDados, resumirMinhaSemana, simularSemanas } from "@/app/restaurante/acoes";
import { Cartao, IconeIA, SeloOrigem } from "./pecas";

export function BotoesSimulacao({ haSimulacao }: { haSimulacao: boolean }) {
  const [rodando, rodar] = useTransition();
  const [qual, setQual] = useState<"simular" | "apagar" | "resetar" | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const executar = (q: "simular" | "apagar" | "resetar", f: () => Promise<{ ok: boolean; erro?: string }>, feito: string) => {
    setQual(q);
    setAviso(null);
    rodar(async () => {
      const r = await f();
      setAviso(r.ok ? feito : (r.erro ?? "Não deu certo."));
      setQual(null);
    });
  };
  const botao = "flex w-full items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-left hover:bg-zinc-50 disabled:opacity-50";
  return (
    <div className="rounded-xl bg-white p-4">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        <Database size={13} /> Modo demo
      </p>
      <div className="mt-2 grid gap-1.5">
        <button disabled={rodando} className={`${botao} border-zinc-900 font-medium`} onClick={() => executar("simular", simularSemanas, "Pronto: 4 semanas simuladas.")}>
          <Play size={14} className="text-zinc-500" /> {qual === "simular" ? "Simulando 4 semanas..." : haSimulacao ? "Simular 4 semanas de novo" : "Simular 4 semanas"}
        </button>
        {haSimulacao && (
          <button disabled={rodando} className={botao} onClick={() => executar("apagar", apagarSimulacao, "Simulação apagada.")}>
            <Eraser size={14} className="text-zinc-500" /> {qual === "apagar" ? "Apagando..." : "Apagar a simulação"}
          </button>
        )}
        <button
          disabled={rodando}
          className={botao}
          onClick={() => {
            if (confirm("Apagar tudo e recriar os dados fictícios do zero? Isso também recomeça a demo de quem estiver testando agora.")) executar("resetar", resetarTodosOsDados, "Dados recriados do zero.");
          }}
        >
          <RotateCcw size={14} className="text-zinc-500" /> {qual === "resetar" ? "Recriando os dados..." : "Resetar dados"}
        </button>
      </div>
      <p className="mt-2 text-[11px] text-zinc-500">
        {aviso ??
          "A simulação passa 4 semanas de pedidos dos 600 clientes fictícios pelas mesmas regras do produto (quem recebe o convite, check-in e benefícios) e sorteia quem salva e quem visita. Todo número que vem dela leva a etiqueta “simulado”. Vale para todos os testadores."}
      </p>
    </div>
  );
}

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
            {resumo.usouFallback && resumo.problemas.length > 0 && (
              <p className="mt-2 text-xs text-cinza">Motivo: {resumo.iaFora ? "IA fora do ar (simulado na demo)" : resumo.problemas.join("; ")}</p>
            )}
          </>
        ) : (
          <p className="text-sm text-cinza">O copiloto explica os números em poucas frases e sugere um ajuste na campanha. Ele não calcula nada: só lê os números deste painel.</p>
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

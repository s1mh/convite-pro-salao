"use client";
// Botões de cliente da tela de Resultados: simular, apagar e resetar (bastidores)
// e o resumo semanal da IA (7.4), com o ajuste sugerido.
import { Check, Database, Eraser, Play, RotateCcw, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { aceitarAjuste, apagarSimulacao, resetarTodosOsDados, resumirDeNovo, simularSemanas } from "@/app/restaurante/acoes";
import { METRICAS } from "@/lib/regras/ajuste";
import type { ResumoGuardado } from "@/lib/servidor/resumo";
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

const formatar = (valor: number, formato: string) => (formato === "pct" ? `${Math.round(valor * 100)}%` : formato === "reais" ? `R$ ${Math.round(valor)}` : String(Math.round(valor)));

// Resumo da semana no topo de Resultados: o que aconteceu, o ajuste sugerido e o efeito
// esperado. A IA sugere; as regras conferem; a Dona Márcia aceita ou ajusta no copiloto.
export function ResumoSemana({ resumo, simulado }: { resumo: ResumoGuardado; simulado: boolean }) {
  const [rodando, rodar] = useTransition();
  const [qual, setQual] = useState<"aceitar" | "resumir" | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aplicado, setAplicado] = useState(false);
  const router = useRouter();
  const comAjuste = resumo.ajuste.tipo !== "nenhum" && resumo.id;
  const e = resumo.estimativa;
  const aceitar = () => {
    setQual("aceitar");
    setErro(null);
    rodar(async () => {
      const r = await aceitarAjuste(resumo.id!);
      if (!r.ok) setErro(r.erro);
      else {
        setAplicado(true);
        router.refresh();
      }
      setQual(null);
    });
  };
  return (
    <Cartao className="border-tinta/15">
      <div className="flex gap-3">
        <IconeIA />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">Resumo da semana</p>
            <SeloOrigem usouFallback={resumo.usouFallback} />
            {simulado && <span className="rounded-full bg-amarelo-claro px-2 py-0.5 text-[10px] font-medium text-[#8a6100]">simulado</span>}
          </div>
          <p className="mt-1.5 leading-relaxed">{resumo.resumo}</p>

          {comAjuste ? (
            <div className="mt-3 rounded-xl border border-cinza-linha p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-cinza">Ajuste sugerido</p>
              <p className="mt-1 text-lg font-semibold">{resumo.descricao}</p>
              <p className="mt-1 text-sm">
                <b>Por quê:</b> {resumo.motivo}
              </p>
              {e && (
                <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                  <span className="rounded-full bg-cinza-claro px-2 py-0.5 text-[11px] font-medium text-cinza">estimativa da IA</span>
                  {METRICAS[e.metrica].nome}: de {formatar(e.de, METRICAS[e.metrica].formato)} para cerca de {formatar(e.para, METRICAS[e.metrica].formato)}
                </p>
              )}
              <p className="mt-2 flex items-center gap-1.5 text-xs text-verde">
                <Check size={13} /> Conferido pelas regras da campanha: trava de margem, horário tranquilo e limites.
              </p>
              {resumo.aplicadoEm || aplicado ? (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-medium">
                  <Check size={15} className="text-verde" /> Ajuste aplicado. A campanha nova já vale na sua demo.
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button disabled={rodando} onClick={aceitar} className="rounded-lg bg-vermelho px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">
                    {qual === "aceitar" ? "Aplicando..." : "Aceitar"}
                  </button>
                  <Link href={`/restaurante/copiloto?ajuste=${resumo.id}`} className="rounded-lg border border-cinza-linha px-4 py-2.5 text-sm font-medium">
                    Ajustar no copiloto
                  </Link>
                </div>
              )}
              {erro && <p className="mt-2 text-sm text-vermelho">{erro}</p>}
            </div>
          ) : (
            <p className="mt-2 text-sm">
              <b>Sugestão:</b> {resumo.motivo}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-cinza">
            <button
              disabled={rodando}
              onClick={() => {
                setQual("resumir");
                rodar(async () => {
                  await resumirDeNovo();
                  setQual(null);
                });
              }}
              className="flex items-center gap-1 underline disabled:opacity-60"
            >
              <Sparkles size={12} /> {qual === "resumir" ? "Resumindo..." : "Resumir de novo"}
            </button>
            {resumo.usouFallback && resumo.problemas.length > 0 && <span>Motivo do texto padrão: {resumo.iaFora ? "IA fora do ar (simulado na demo)" : resumo.problemas.slice(-2).join("; ")}</span>}
          </div>
        </div>
      </div>
    </Cartao>
  );
}

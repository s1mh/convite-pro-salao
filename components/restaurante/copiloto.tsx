"use client";
// Copiloto do restaurante (seção 9): a IA analisa e sugere, a Dona Márcia edita,
// o quadro de regras confere tudo na hora e nada vai ao ar sem aprovação.
import { AlertTriangle, Check, Sparkles, X } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { analisarMeuSalao, aprovarMinhaCampanha } from "@/app/restaurante/acoes";
import { faixaHoras, reais, siglaDia } from "@/lib/formato";
import type { Diagnostico } from "@/lib/ia/diagnostico";
import { validarCampanha, type CampanhaEditavel } from "@/lib/regras/campanha";
import { limiteDescontoPelaMargem, type Financeiro } from "@/lib/regras/desconto";
import { NOMES_DIAS } from "@/lib/regras/horario";
import type { Campanha, Ocupacao, Verificacao } from "@/lib/regras/tipos";
import { MapaCalor, ORDEM_DIAS } from "./mapa-calor";
import { Cartao, IconeIA, SeloOrigem, Titulo } from "./pecas";

const HORAS = Array.from({ length: 14 }, (_, i) => 11 + i); // 11h a 24h

export function Copiloto({ financeiro, ocupacoes, campanhaAtual }: { financeiro: Financeiro; ocupacoes: Ocupacao[]; campanhaAtual: Campanha | null }) {
  const [campanha, setCampanha] = useState<CampanhaEditavel>(
    campanhaAtual ?? { dias: [], hora_inicio: 18, hora_fim: 20, desconto_reais: 0, desconto_maximo: 20, validade_dias: 21, limite_diario: 10, teto_diario_usos: 10 },
  );
  const [diagnostico, setDiagnostico] = useState<Diagnostico | null>(null);
  const [errosServidor, setErrosServidor] = useState<Verificacao[] | null>(null);
  const [analisando, analisar] = useTransition();
  const [aprovando, aprovar] = useTransition();

  const validacao = useMemo(() => validarCampanha(campanha, ocupacoes, financeiro), [campanha, ocupacoes, financeiro]);
  const limiteMargem = limiteDescontoPelaMargem(financeiro);
  const mudar = (parte: Partial<CampanhaEditavel>) => {
    setErrosServidor(null);
    setCampanha((c) => ({ ...c, ...parte }));
  };

  const pedirAnalise = () =>
    analisar(async () => {
      const d = await analisarMeuSalao(campanha.desconto_maximo || 20);
      setDiagnostico(d);
      if (d.campanha) mudar({ ...d.campanha, teto_diario_usos: d.campanha.limite_diario });
    });

  const pedirAprovacao = () =>
    aprovar(async () => {
      const r = await aprovarMinhaCampanha(campanha, diagnostico?.explicacao ?? null);
      if (r && !r.ok) setErrosServidor(r.verificacoes.filter((v) => !v.ok));
    });

  return (
    <>
      <Titulo
        titulo="Copiloto"
        subtitulo="Encontre os horários vazios do salão e crie um convite para quem pede delivery e mora perto"
        acao={
          <button onClick={pedirAnalise} disabled={analisando} className="flex items-center gap-1.5 rounded-lg bg-vermelho px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">
            <Sparkles size={15} /> {analisando ? "Analisando o salão..." : diagnostico ? "Analisar de novo" : "Analisar meu salão"}
          </button>
        }
      />

      {diagnostico ? (
        <Cartao className="flex gap-4 bg-cinza-claro/60">
          <IconeIA />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-cinza">Sugestão do copiloto</p>
              <SeloOrigem usouFallback={diagnostico.usouFallback} />
            </div>
            <p className="mt-1.5 leading-relaxed">{diagnostico.explicacao}</p>
            {diagnostico.faixas.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {diagnostico.faixas.map((f) => (
                  <span key={`${f.dia_semana}-${f.hora_inicio}`} className="rounded-full border border-cinza-linha bg-white px-3 py-1 text-xs">
                    <span className="capitalize">{NOMES_DIAS[f.dia_semana]}</span>, {faixaHoras(f.hora_inicio, f.hora_fim)} · {Math.round(f.ocupacao_media * 100)}%
                  </span>
                ))}
              </div>
            )}
            {diagnostico.ajustes.length > 0 && (
              <div className="mt-3 flex gap-2 rounded-lg bg-amarelo-claro px-3 py-2 text-xs text-[#6b4b00]">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">O sistema ajustou a sugestão da IA:</p>
                  {diagnostico.ajustes.map((a) => (
                    <p key={a}>{a}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Cartao>
      ) : (
        <Cartao className="flex items-center gap-4 bg-cinza-claro/60">
          <IconeIA />
          <p className="text-sm text-cinza">
            {analisando
              ? "Lendo a ocupação das últimas 4 semanas, a sua margem e os clientes de delivery que moram perto..."
              : campanhaAtual
                ? "Abaixo está a campanha que está no ar. Clique em Analisar meu salão para o copiloto sugerir uma nova, ou edite e aprove."
                : "Clique em Analisar meu salão. O copiloto olha a ocupação das últimas 4 semanas e sugere uma campanha que cabe na sua margem."}
          </p>
        </Cartao>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Cartao>
          <p className="font-semibold">Ocupação do salão</p>
          <p className="mb-4 text-xs text-cinza">Média das últimas 4 semanas, em %. O contorno vermelho mostra os horários da campanha.</p>
          <MapaCalor ocupacoes={ocupacoes} destaque={campanha} compacto />
        </Cartao>

        <Cartao>
          <p className="font-semibold">{diagnostico?.campanha ? "Campanha sugerida" : campanhaAtual ? "Campanha no ar" : "Campanha"}</p>
          <p className="text-xs text-cinza">Tudo aqui é editável. O quadro de regras confere na hora.</p>

          <div className="mt-4 space-y-4 text-sm">
            <Campo rotulo="Dias">
              <div className="flex flex-wrap gap-1.5">
                {ORDEM_DIAS.map((d) => {
                  const ativo = campanha.dias.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => mudar({ dias: ativo ? campanha.dias.filter((x) => x !== d) : [...campanha.dias, d].sort() })}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${ativo ? "bg-tinta text-white" : "bg-cinza-claro text-cinza"}`}
                    >
                      {siglaDia(d)}
                    </button>
                  );
                })}
              </div>
            </Campo>

            <Campo rotulo="Horário">
              <div className="flex items-center gap-2">
                <Seletor valor={campanha.hora_inicio} opcoes={HORAS.slice(0, -1)} aoMudar={(v) => mudar({ hora_inicio: v })} />
                <span className="text-cinza">às</span>
                <Seletor valor={campanha.hora_fim} opcoes={HORAS.slice(1)} aoMudar={(v) => mudar({ hora_fim: v })} />
              </div>
            </Campo>

            <Campo rotulo="Desconto por visita">
              <div className="flex items-center gap-3">
                <Numero valor={campanha.desconto_reais} prefixo="R$" aoMudar={(v) => mudar({ desconto_reais: v })} />
                <input
                  type="range"
                  min={0}
                  max={Math.max(campanha.desconto_maximo, 1)}
                  step={1}
                  value={campanha.desconto_reais}
                  onChange={(e) => mudar({ desconto_reais: Number(e.target.value) })}
                  className="flex-1 accent-tinta"
                  aria-label="Desconto por visita"
                />
              </div>
              <p className="mt-1.5 text-xs text-cinza">
                Margem depois do desconto: <b className={validacao.margem < financeiro.margem_minima ? "text-vermelho" : "text-tinta"}>{Math.round(validacao.margem * 100)}%</b>. Acima de{" "}
                {reais(limiteMargem)} a margem fica abaixo de {Math.round(financeiro.margem_minima * 100)}% e a campanha é bloqueada.
              </p>
            </Campo>

            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="Teto por visita">
                <Numero valor={campanha.desconto_maximo} prefixo="R$" aoMudar={(v) => mudar({ desconto_maximo: v })} />
              </Campo>
              <Campo rotulo="Validade">
                <Numero valor={campanha.validade_dias} sufixo="dias" aoMudar={(v) => mudar({ validade_dias: v })} />
              </Campo>
              <Campo rotulo="Convites por dia">
                <Numero valor={campanha.limite_diario} aoMudar={(v) => mudar({ limite_diario: v })} />
              </Campo>
              <Campo rotulo="Descontos por dia">
                <Numero valor={campanha.teto_diario_usos} aoMudar={(v) => mudar({ teto_diario_usos: v })} />
              </Campo>
            </div>
          </div>
        </Cartao>
      </div>

      <Cartao className="mt-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Regras conferidas</p>
            <p className="text-xs text-cinza">Quem decide valor, horário e limites é esta regra fixa, não a IA.</p>
            <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
              {validacao.verificacoes.map((v) => (
                <li key={v.regra} className={`flex items-start gap-2 ${v.ok ? "" : "text-vermelho"}`}>
                  {v.ok ? <Check size={15} className="mt-0.5 shrink-0 text-verde-icone" /> : <X size={15} className="mt-0.5 shrink-0" />}
                  {v.detalhe}
                </li>
              ))}
            </ul>
            {errosServidor && <p className="mt-3 text-sm text-vermelho">O servidor recusou a campanha: {errosServidor.map((e) => e.detalhe).join("; ")}.</p>}
          </div>
          <div className="text-right">
            <button
              onClick={pedirAprovacao}
              disabled={!validacao.ok || aprovando}
              className="rounded-lg bg-vermelho px-6 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-cinza-medio"
            >
              {aprovando ? "Aprovando e escrevendo os materiais..." : "Aprovar campanha"}
            </button>
            <p className="mt-1.5 max-w-64 text-xs text-cinza">
              {validacao.ok ? (campanhaAtual ? "A campanha atual será pausada." : "Os convites começam a aparecer na hora.") : "Corrija os itens em vermelho para aprovar."}
            </p>
          </div>
        </div>
      </Cartao>
    </>
  );
}

function Campo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-cinza">{rotulo}</p>
      {children}
    </div>
  );
}

function Seletor({ valor, opcoes, aoMudar }: { valor: number; opcoes: number[]; aoMudar: (v: number) => void }) {
  return (
    <select value={valor} onChange={(e) => aoMudar(Number(e.target.value))} className="rounded-lg border border-cinza-linha bg-white px-2.5 py-1.5">
      {opcoes.map((h) => (
        <option key={h} value={h}>
          {h}h
        </option>
      ))}
    </select>
  );
}

function Numero({ valor, aoMudar, prefixo, sufixo }: { valor: number; aoMudar: (v: number) => void; prefixo?: string; sufixo?: string }) {
  return (
    <label className="flex w-28 items-center gap-1.5 rounded-lg border border-cinza-linha bg-white px-2.5 py-1.5">
      {prefixo && <span className="text-cinza">{prefixo}</span>}
      <input
        type="number"
        min={0}
        value={Number.isFinite(valor) ? valor : ""}
        onChange={(e) => aoMudar(e.target.value === "" ? 0 : Number(e.target.value))}
        className="w-full min-w-0 bg-transparent outline-none"
      />
      {sufixo && <span className="text-xs text-cinza">{sufixo}</span>}
    </label>
  );
}

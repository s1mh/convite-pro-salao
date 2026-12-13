"use client";
// Copiloto do restaurante (7.1): a IA analisa e sugere, a Dona Márcia edita, o quadro de
// regras confere tudo na hora e nada vai ao ar sem aprovação. Quem decide é a regra fixa.
import { AlertTriangle, Check, Sparkles, X } from "lucide-react";
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { analisarMeuSalao, aprovarMinhaCampanha } from "@/app/restaurante/acoes";
import { faixaHoras, reais, siglaDia } from "@/lib/formato";
import type { Diagnostico } from "@/lib/ia/diagnostico";
import { validarCampanha, type CampanhaEditavel } from "@/lib/regras/campanha";
import { NOMES_DIAS } from "@/lib/regras/horario";
import type { Financeiro, ItemCardapio, Ocupacao, Verificacao } from "@/lib/regras/tipos";
import { MapaCalor, ORDEM_DIAS } from "./mapa-calor";
import { Cartao, DecisaoRestaurante, IconeIA, PainelBastidores, Titulo } from "./pecas";

const HORAS = Array.from({ length: 13 }, (_, i) => 11 + i); // 11h a 23h
const pct = (v: number | null) => (v === null ? "-" : `${Math.round(v * 100)}%`);

type Props = {
  financeiro: Financeiro;
  ocupacoes: Ocupacao[];
  cardapio: ItemCardapio[];
  inicial: CampanhaEditavel;
  origemInicial: "casa" | "sua" | "margem" | "ajuste";
  falhas: ReactNode;
  ajuste?: { descricao: string; motivo: string } | null; // veio do "Ajustar no copiloto", em Resultados
};

export function Copiloto({ financeiro, ocupacoes, cardapio, inicial, origemInicial, falhas, ajuste = null }: Props) {
  const [campanha, setCampanha] = useState<CampanhaEditavel>(inicial);
  const [diagnostico, setDiagnostico] = useState<Diagnostico | null>(null);
  const [recusa, setRecusa] = useState<{ erro: string | null; verificacoes: Verificacao[] } | null>(null);
  const [analisando, analisar] = useTransition();
  const [aprovando, aprovar] = useTransition();

  const validacao = useMemo(() => validarCampanha(campanha, ocupacoes, cardapio, financeiro), [campanha, ocupacoes, cardapio, financeiro]);
  const mudar = (parte: Partial<CampanhaEditavel>) => {
    setRecusa(null);
    setCampanha((c) => ({ ...c, ...parte }));
  };
  const daSalao = cardapio.filter((i) => i.preco_salao !== null);
  const pratos = daSalao.filter((i) => i.categoria === "prato");
  const extras = daSalao.filter((i) => i.categoria !== "prato");
  const nome = (id: string | null) => cardapio.find((i) => i.id === id)?.nome ?? "";

  const pedirAnalise = () =>
    analisar(async () => {
      const d = await analisarMeuSalao();
      setDiagnostico(d);
      if (d.campanha) mudar(d.campanha);
    });

  const pedirAprovacao = () =>
    aprovar(async () => {
      const r = await aprovarMinhaCampanha(campanha, diagnostico?.explicacao ?? null);
      if (r && !r.ok) setRecusa({ erro: r.erro, verificacoes: r.verificacoes.filter((v) => !v.ok) });
    });

  const reprovadas = validacao.verificacoes.filter((v) => !v.ok);

  return (
    <div className="flex flex-col xl:flex-row">
      <main className="min-w-0 flex-1 px-4 py-5 md:px-8 md:py-7">
        <div className="mx-auto max-w-5xl">
          <Titulo
            titulo="Copiloto"
            subtitulo="Encontre os horários vazios do salão e monte a campanha do Comer Fora para quem já pede delivery e mora perto"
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
                <p className="text-xs font-medium uppercase tracking-wide text-cinza">Diagnóstico do copiloto</p>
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
              </div>
            </Cartao>
          ) : (
            <Cartao className="flex items-center gap-4 bg-cinza-claro/60">
              <IconeIA />
              <p className="text-sm text-cinza">
                {analisando
                  ? "Lendo a ocupação das últimas 4 semanas, o cardápio, a sua margem e os clientes de delivery que moram perto..."
                  : "Clique em Analisar meu salão. O copiloto sugere horários, o prato do 2 por 1, o bônus do horário tranquilo e a cartela, dentro da sua margem. Você pode editar tudo antes de aprovar."}
              </p>
            </Cartao>
          )}

          <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
            <Cartao>
              <p className="font-semibold">Ocupação do salão</p>
              <p className="mb-4 text-xs text-cinza">Média das últimas 4 semanas, em %. O contorno vermelho mostra os horários do convite.</p>
              <MapaCalor ocupacoes={ocupacoes} destaque={campanha} compacto />

              <div className="mt-5 space-y-4 text-sm">
                <Campo rotulo="Dias do convite">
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
                <Campo rotulo="Horário tranquilo">
                  <div className="flex items-center gap-2">
                    <Seletor valor={campanha.hora_inicio} opcoes={HORAS.slice(0, -1).map((h) => [h, `${h}h`])} aoMudar={(v) => mudar({ hora_inicio: Number(v) })} />
                    <span className="text-cinza">às</span>
                    <Seletor valor={campanha.hora_fim} opcoes={HORAS.slice(1).map((h) => [h, `${h}h`])} aoMudar={(v) => mudar({ hora_fim: Number(v) })} />
                  </div>
                </Campo>
              </div>
            </Cartao>

            <Cartao>
              <p className="font-semibold">{diagnostico?.campanha ? "Campanha sugerida" : origemInicial === "ajuste" ? "Campanha com o ajuste da semana" : origemInicial === "sua" ? "Sua campanha no ar" : "Campanha"}</p>
              <p className="text-xs text-cinza">Tudo é editável. As margens são de uma mesa de 2 ({reais(financeiro.ticket_mesa)} de ticket, {reais(financeiro.custo_mesa)} de custo).</p>
              <div className="mt-4 space-y-4 text-sm">
                <Campo rotulo="2 por 1 na primeira visita" margem={validacao.margens.dois_por_um} financeiro={financeiro}>
                  <Seletor
                    valor={campanha.item_2por1}
                    opcoes={pratos.map((i) => [i.id, `${i.nome} · ${reais(i.preco_salao!)}`])}
                    aoMudar={(v) => mudar({ item_2por1: v })}
                  />
                  <label className="mt-2 flex items-center gap-2 text-xs text-cinza">
                    <input type="checkbox" checked={!campanha.dois_por_um_so_no_horario} onChange={(e) => mudar({ dois_por_um_so_no_horario: !e.target.checked })} />
                    Regra da casa: o 2 por 1 vale em qualquer horário
                  </label>
                </Campo>
                <Campo rotulo="Bônus do horário tranquilo" margem={validacao.margens.bonus} financeiro={financeiro}>
                  <div className="flex gap-1.5">
                    {(["cortesia", "selo_dobro"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => mudar({ bonus_tipo: t, bonus_item: t === "cortesia" ? (campanha.bonus_item ?? extras[0]?.id ?? null) : null })}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium ${campanha.bonus_tipo === t ? "bg-tinta text-white" : "bg-cinza-claro text-cinza"}`}
                      >
                        {t === "cortesia" ? "Cortesia" : "Selo em dobro"}
                      </button>
                    ))}
                  </div>
                  {campanha.bonus_tipo === "cortesia" && (
                    <div className="mt-2">
                      <Seletor
                        valor={campanha.bonus_item ?? ""}
                        opcoes={extras.map((i) => [i.id, `${i.nome} · custo ${reais(i.custo)}`])}
                        aoMudar={(v) => mudar({ bonus_item: v })}
                      />
                    </div>
                  )}
                </Campo>
                <Campo rotulo="Cartela de selos" margem={validacao.margens.premio} financeiro={financeiro}>
                  <div className="flex items-center gap-2">
                    <Numero valor={campanha.selos_cartela} sufixo="selos" aoMudar={(v) => mudar({ selos_cartela: v })} />
                    <Seletor valor={campanha.premio_item} opcoes={daSalao.map((i) => [i.id, i.nome])} aoMudar={(v) => mudar({ premio_item: v })} />
                  </div>
                </Campo>
                <div className="grid grid-cols-2 gap-3">
                  <Campo rotulo="Convites por dia">
                    <Numero valor={campanha.limite_diario} aoMudar={(v) => mudar({ limite_diario: v })} />
                  </Campo>
                  <Campo rotulo="Benefícios usados por dia">
                    <Numero valor={campanha.teto_diario} aoMudar={(v) => mudar({ teto_diario: v })} />
                  </Campo>
                </div>
              </div>
            </Cartao>
          </div>

          <Cartao className="mt-5">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Regras conferidas</p>
                <p className="text-xs text-cinza">Horário, ofertas e limites passam por esta regra fixa, não pela IA.</p>
                <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
                  {validacao.verificacoes.map((v) => (
                    <li key={v.regra} className={`flex items-start gap-2 ${v.ok ? "" : "text-vermelho"}`}>
                      {v.ok ? <Check size={15} className="mt-0.5 shrink-0 text-verde-icone" /> : <X size={15} className="mt-0.5 shrink-0" />}
                      {v.detalhe}
                    </li>
                  ))}
                </ul>
                {recusa && (
                  <p className="mt-3 text-sm text-vermelho">
                    {recusa.erro ?? `O servidor recusou a campanha: ${recusa.verificacoes.map((e) => e.detalhe).join("; ")}.`}
                  </p>
                )}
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
                  {validacao.ok ? "Os convites passam a usar esta campanha na hora." : "Corrija os itens em vermelho para aprovar."}
                </p>
              </div>
            </div>
          </Cartao>
        </div>
      </main>

      <PainelBastidores>
        {diagnostico &&
          (diagnostico.usouFallback ? (
            <DecisaoRestaurante etiqueta="Texto padrão" tom="falha">
              A IA não foi usada, então o código montou a sugestão sozinho: as faixas abaixo de 40% no jantar, o prato mais pedido no delivery e a cortesia mais barata que
              cabe na margem.
              {diagnostico.problemas.length > 0 && <span className="mt-1 block text-zinc-500">Motivo: {diagnostico.problemas.slice(-2).join(" · ")}</span>}
            </DecisaoRestaurante>
          ) : (
            <DecisaoRestaurante etiqueta="IA analisou" tom="ia">
              Versão do prompt: diagnostico.v2. O código conferiu cada hora contra a ocupação real, cada item contra o cardápio e todo número da explicação contra os dados recebidos.
            </DecisaoRestaurante>
          ))}
        {diagnostico && diagnostico.ajustes.length > 0 && (
          <DecisaoRestaurante etiqueta="Trava de margem ajustou" tom="regra">
            <span className="flex gap-1.5">
              <AlertTriangle size={13} className="mt-0.5 shrink-0 text-amber-600" />
              <span>{diagnostico.ajustes.join(" ")}</span>
            </span>
          </DecisaoRestaurante>
        )}
        {ajuste && !diagnostico && (
          <DecisaoRestaurante etiqueta="Ajuste da semana" tom="ia">
            Preenchida com o ajuste que a IA sugeriu em Resultados: <b>{ajuste.descricao}</b>. {ajuste.motivo} Edite o que quiser e aprove; as regras conferem tudo de novo.
          </DecisaoRestaurante>
        )}
        {origemInicial === "margem" && !diagnostico && (
          <DecisaoRestaurante etiqueta="Falha de teste" tom="falha">
            A campanha foi preenchida com o 2 por 1 na {nome(inicial.item_2por1).toLowerCase()}, o prato mais caro. A trava de margem bloqueia a aprovação: veja o item em vermelho.
          </DecisaoRestaurante>
        )}
        <DecisaoRestaurante etiqueta="Trava de margem" tom={reprovadas.length ? "falha" : "regra"}>
          {reprovadas.length
            ? `Bloqueada: ${reprovadas.length} regra${reprovadas.length > 1 ? "s" : ""} em vermelho. O sistema confere de novo ao aprovar.`
            : `Tudo dentro da margem mínima de ${pct(financeiro.margem_minima)}. A mesma conferência roda de novo ao aprovar.`}
        </DecisaoRestaurante>
        <DecisaoRestaurante etiqueta="Só para você" tom="dado">
          A campanha que você aprovar vale só para a sua demo: os convites do seu cliente passam a usá-la. Os outros testadores continuam com a campanha da casa.
        </DecisaoRestaurante>
        {falhas}
      </PainelBastidores>
    </div>
  );
}

function Campo({ rotulo, children, margem, financeiro }: { rotulo: string; children: ReactNode; margem?: number | null; financeiro?: Financeiro }) {
  const baixa = margem != null && financeiro && margem <= financeiro.margem_minima;
  return (
    <div>
      <p className="mb-1.5 flex items-center justify-between text-xs font-medium text-cinza">
        {rotulo}
        {margem !== undefined && <span className={baixa ? "text-vermelho" : ""}>margem {pct(margem)}</span>}
      </p>
      {children}
    </div>
  );
}

function Seletor<T extends string | number>({ valor, opcoes, aoMudar }: { valor: T; opcoes: [T, string][]; aoMudar: (v: string) => void }) {
  return (
    <select value={valor} onChange={(e) => aoMudar(e.target.value)} className="w-full max-w-full rounded-lg border border-cinza-linha bg-white px-2.5 py-1.5">
      {opcoes.map(([v, r]) => (
        <option key={v} value={v}>
          {r}
        </option>
      ))}
    </select>
  );
}

function Numero({ valor, aoMudar, sufixo }: { valor: number; aoMudar: (v: number) => void; sufixo?: string }) {
  return (
    <label className="flex w-28 shrink-0 items-center gap-1.5 rounded-lg border border-cinza-linha bg-white px-2.5 py-1.5">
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

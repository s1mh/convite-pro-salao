import { Sparkles } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { BastidoresRestaurante } from "@/components/restaurante/bastidores-restaurante";
import { MapaCalor } from "@/components/restaurante/mapa-calor";
import { Carregando, Cartao, ComBastidores, DecisaoRestaurante, Indicador, Titulo } from "@/components/restaurante/pecas";
import { faixaHoras, listaDias } from "@/lib/formato";
import { faixasOciosas, NOMES_DIAS } from "@/lib/regras/horario";
import { palavraDoDia } from "@/lib/regras/palavra";
import { buscarCardapio, buscarOcupacao, campanhaAtiva } from "@/lib/servidor/dados";
import { agora } from "@/lib/servidor/relogio";
import { clientesProximos, numerosDaSemana, restauranteDemo } from "@/lib/servidor/restaurante";
import { idVisitante } from "@/lib/servidor/visitante";

export default function PaginaPainel() {
  return (
    <Suspense fallback={<Carregando />}>
      <Painel />
    </Suspense>
  );
}

async function Painel() {
  const momento = await agora();
  const r = await restauranteDemo();
  const [ocupacoes, cardapio, campanha, semana, clientes] = await Promise.all([
    buscarOcupacao(r.id),
    buscarCardapio(r.id),
    campanhaAtiva(r.id, await idVisitante()),
    numerosDaSemana(r, momento),
    clientesProximos(r, momento),
  ]);
  const nome = (id: string | null) => cardapio.find((i) => i.id === id)?.nome.toLowerCase() ?? "";
  const media = ocupacoes.reduce((s, o) => s + o.ocupacao_media, 0) / (ocupacoes.length || 1);
  const ociosas = faixasOciosas(ocupacoes);
  const horasOciosas = ociosas.reduce((s, f) => s + f.hora_fim - f.hora_inicio, 0);
  const piores = [...ociosas].sort((a, b) => a.ocupacao_media - b.ocupacao_media).slice(0, 3);
  const segredo = process.env.QR_SECRET;

  return (
    <ComBastidores
      bastidores={
        <BastidoresRestaurante>
          <DecisaoRestaurante etiqueta="Horário tranquilo" tom="regra">
            Uma hora é tranquila quando, na média das últimas 4 semanas, menos de 40% das mesas estavam ocupadas. Pico é 75% ou mais. A Nonna Rosa tem {horasOciosas} horas tranquilas por semana.
          </DecisaoRestaurante>
          <DecisaoRestaurante etiqueta={campanha?.visitante ? "Sua campanha" : "Campanha da casa"} tom="dado">
            {campanha?.visitante
              ? "Esta campanha foi aprovada por você no copiloto e vale só para a sua demo. Os outros testadores continuam vendo a campanha da casa."
              : "Esta é a campanha de exemplo da Nonna Rosa. Se você aprovar outra no copiloto, ela passa a valer só para a sua demo."}
          </DecisaoRestaurante>
          <DecisaoRestaurante etiqueta="Quem pode receber" tom="regra">
            Alcance do convite: {clientes.primeiraVisita + clientes.volta} clientes pediram 2 vezes ou mais nos últimos 60 dias e moram a até 3 km. {clientes.primeiraVisita} nunca vieram ao salão e{" "}
            {clientes.volta} já vieram.
          </DecisaoRestaurante>
        </BastidoresRestaurante>
      }
    >
      <Titulo
        titulo="Painel do salão"
        subtitulo={`${r.lugares} lugares · ${r.endereco}`}
        acao={
          <Link href="/restaurante/copiloto" className="flex items-center gap-1.5 rounded-lg bg-vermelho px-4 py-2.5 text-sm font-medium text-white">
            <Sparkles size={15} /> Analisar meu salão
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador rotulo="Ocupação média do salão" valor={`${Math.round(media * 100)}%`} detalhe="Últimas 4 semanas" />
        <Indicador rotulo="Horas tranquilas por semana" valor={horasOciosas} detalhe="Abaixo de 40% de ocupação" />
        <Indicador rotulo="Convites mostrados" valor={semana.convites} detalhe={`${semana.salvos} salvos · últimos 7 dias`} />
        <Indicador rotulo="Check-ins no salão" valor={semana.checkins} detalhe={`${semana.ociosos} no horário tranquilo · 7 dias`} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
        <Cartao>
          <p className="font-semibold">Ocupação do salão</p>
          <p className="mb-4 text-xs text-cinza">Média das últimas 4 semanas, em % dos lugares ocupados</p>
          <MapaCalor ocupacoes={ocupacoes} destaque={campanha} />
        </Cartao>

        <div className="space-y-5">
          {r.usa_palavra_do_dia && segredo && (
            <Cartao>
              <p className="text-xs font-medium uppercase tracking-wide text-cinza">Palavra do dia</p>
              <p className="mt-1 text-2xl font-bold capitalize">{palavraDoDia(r.id, momento, segredo)}</p>
              <p className="mt-1 text-xs text-cinza">Passe para a equipe. O garçom fala a palavra na hora do check-in. Ela muda todo dia.</p>
            </Cartao>
          )}
          <Cartao>
            <p className="font-semibold">Campanha no ar</p>
            {campanha ? (
              <div className="mt-2 space-y-1.5 text-sm">
                <p>
                  <b>2 por 1</b> na {nome(campanha.item_2por1)}, na primeira visita
                </p>
                <p>
                  <b>{campanha.bonus_tipo === "cortesia" ? `${nome(campanha.bonus_item)} de cortesia` : "Selo em dobro"}</b> no horário tranquilo
                </p>
                <p>
                  Cartela de <b>{campanha.selos_cartela} selos</b>: {nome(campanha.premio_item)}
                </p>
                <p className="text-cinza">
                  {listaDias(campanha.dias)}, das {faixaHoras(campanha.hora_inicio, campanha.hora_fim)} · até {campanha.limite_diario} convites por dia
                </p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-cinza">Nenhuma campanha ativa. Peça uma análise ao copiloto.</p>
            )}
          </Cartao>
          <Cartao>
            <p className="font-semibold">Horários mais vazios</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {piores.map((f) => (
                <li key={`${f.dia_semana}-${f.hora_inicio}`} className="flex justify-between">
                  <span>
                    <span className="capitalize">{NOMES_DIAS[f.dia_semana]}</span>, {faixaHoras(f.hora_inicio, f.hora_fim)}
                  </span>
                  <span className="text-cinza">{Math.round(f.ocupacao_media * 100)}%</span>
                </li>
              ))}
              {piores.length === 0 && <li className="text-cinza">Nenhum horário abaixo de 40%.</li>}
            </ul>
          </Cartao>
        </div>
      </div>
    </ComBastidores>
  );
}

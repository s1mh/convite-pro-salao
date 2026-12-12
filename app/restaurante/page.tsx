import { Sparkles } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Carregando } from "@/components/app/pecas";
import { MapaCalor } from "@/components/restaurante/mapa-calor";
import { Cartao, Indicador, Titulo } from "@/components/restaurante/pecas";
import { dataCurta, faixaHoras, listaDias, reais } from "@/lib/formato";
import { REGRAS } from "@/lib/regras/config";
import { faixasOciosas, fimDaValidade, NOMES_DIAS } from "@/lib/regras/horario";
import { palavraDoDia } from "@/lib/regras/palavra";
import { buscarOcupacao, buscarRestaurante, campanhaAtiva, RESTAURANTE_DEMO } from "@/lib/servidor/dados";
import { agora } from "@/lib/servidor/relogio";
import { numerosDaSemana } from "@/lib/servidor/restaurante";

export default function PaginaPainel() {
  return (
    <Suspense fallback={<Carregando />}>
      <Painel />
    </Suspense>
  );
}

async function Painel() {
  const momento = await agora();
  const [restaurante, ocupacoes] = await Promise.all([buscarRestaurante(RESTAURANTE_DEMO), buscarOcupacao(RESTAURANTE_DEMO)]);
  if (!restaurante) return <p>Restaurante não encontrado. Rode o seed.</p>;
  const [campanha, semana] = await Promise.all([campanhaAtiva(restaurante.id, momento), numerosDaSemana(restaurante, momento)]);

  const media = ocupacoes.reduce((s, o) => s + o.ocupacao_media, 0) / (ocupacoes.length || 1);
  const ociosas = faixasOciosas(ocupacoes);
  const horasOciosas = ociosas.reduce((s, f) => s + f.hora_fim - f.hora_inicio, 0);
  const piores = [...ociosas].sort((a, b) => a.ocupacao_media - b.ocupacao_media).slice(0, 3);

  return (
    <>
      <Titulo
        titulo="Painel do salão"
        subtitulo={`${restaurante.lugares} lugares · ${restaurante.endereco}`}
        acao={
          <Link href="/restaurante/copiloto" className="flex items-center gap-1.5 rounded-lg bg-vermelho px-4 py-2.5 text-sm font-medium text-white">
            <Sparkles size={15} /> Analisar meu salão
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador rotulo="Ocupação média do salão" valor={`${Math.round(media * 100)}%`} detalhe="Últimas 4 semanas" />
        <Indicador rotulo="Horas ociosas por semana" valor={horasOciosas} detalhe="Abaixo de 40% de ocupação" />
        <Indicador rotulo="Convites mostrados" valor={semana.convitesMostrados} detalhe="Últimos 7 dias" />
        <Indicador rotulo="Descontos usados" valor={semana.descontosUsados} detalhe={`${reais(semana.totalDescontos)} em 7 dias`} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
        <Cartao>
          <p className="font-semibold">Ocupação do salão</p>
          <p className="mb-4 text-xs text-cinza">Média das últimas 4 semanas, em % dos lugares ocupados</p>
          <MapaCalor ocupacoes={ocupacoes} destaque={campanha} />
        </Cartao>

        <div className="space-y-5">
          {REGRAS.checkin.palavraDoDia && (
            <Cartao>
              <p className="text-xs font-medium uppercase tracking-wide text-cinza">Palavra do dia</p>
              <p className="mt-1 text-2xl font-bold capitalize">{palavraDoDia(restaurante.id, momento, process.env.QR_SECRET ?? "")}</p>
              <p className="mt-1 text-xs text-cinza">Passe para a equipe. O garçom fala a palavra ao cliente na hora do check-in, e ela muda todo dia.</p>
            </Cartao>
          )}
          <Cartao>
            <p className="font-semibold">Campanha no ar</p>
            {campanha ? (
              <div className="mt-2 space-y-1 text-sm">
                <p>
                  <b>{reais(campanha.desconto_reais)}</b> de desconto por visita
                </p>
                <p className="text-cinza">
                  {listaDias(campanha.dias)}, das {faixaHoras(campanha.hora_inicio, campanha.hora_fim)}
                </p>
                <p className="text-cinza">Até {campanha.limite_diario} convites por dia · vale até {dataCurta(fimDaValidade(campanha)!)}</p>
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
    </>
  );
}

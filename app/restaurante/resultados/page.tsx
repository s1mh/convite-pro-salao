import { AlertTriangle } from "lucide-react";
import { Suspense } from "react";
import { Carregando } from "@/components/app/pecas";
import { Cartao, Indicador, Titulo } from "@/components/restaurante/pecas";
import { ResumoSemana } from "@/components/restaurante/resumo-semana";
import { dataCurta, horaMinuto, reais } from "@/lib/formato";
import { buscarRestaurante, RESTAURANTE_DEMO } from "@/lib/servidor/dados";
import { agora } from "@/lib/servidor/relogio";
import { numerosDaSemana } from "@/lib/servidor/restaurante";

export default function PaginaResultados() {
  return (
    <Suspense fallback={<Carregando />}>
      <Resultados />
    </Suspense>
  );
}

async function Resultados() {
  const momento = await agora();
  const restaurante = await buscarRestaurante(RESTAURANTE_DEMO);
  if (!restaurante) return <p>Restaurante não encontrado. Rode o seed.</p>;
  const n = await numerosDaSemana(restaurante, momento);
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "–");

  return (
    <>
      <Titulo titulo="Resultados" subtitulo="Últimos 7 dias, com os dados guardados no banco" />
      <ResumoSemana />

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador rotulo="Convites mostrados" valor={n.convitesMostrados} detalhe={`${n.convitesAceitos} salvos pelo cliente`} />
        <Indicador rotulo="Check-ins no salão" valor={n.checkins} detalhe={`${n.checkinsComConvite} vieram com convite`} />
        <Indicador rotulo="Visitas em horário ocioso" valor={pct(n.checkinsOciosos, n.checkins)} detalhe={`${n.checkinsOciosos} de ${n.checkins} check-ins`} />
        <Indicador rotulo="Descontos usados" valor={n.descontosUsados} detalhe={`${reais(n.totalDescontos)} no total`} />
      </div>

      <Cartao className="mt-5">
        <p className="font-semibold">Check-ins suspeitos</p>
        <p className="text-xs text-cinza">Mesmo aparelho em mais de 3 contas no mesmo dia. O desconto não é bloqueado, só fica marcado aqui.</p>
        {n.suspeitos.length ? (
          <ul className="mt-3 divide-y divide-cinza-linha text-sm">
            {n.suspeitos.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2">
                <AlertTriangle size={15} className="text-vermelho" />
                <span className="flex-1">{s.customers?.primeiro_nome ?? "Cliente"}</span>
                <span className="text-cinza">Aparelho {s.device_id}</span>
                <span className="text-cinza">
                  {dataCurta(s.criado_em)} {horaMinuto(s.criado_em)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-cinza">Nenhum check-in suspeito nesta semana.</p>
        )}
      </Cartao>

      <p className="mt-5 text-xs text-cinza">
        Na próxima etapa este painel ganha a comparação com o grupo de controle (visitas a mais e variação do delivery) e o simulador de 4 semanas.
      </p>
    </>
  );
}

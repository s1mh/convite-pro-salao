import { Suspense } from "react";
import { Carregando } from "@/components/app/pecas";
import { PainelResultados } from "@/components/restaurante/painel-resultados";
import { Titulo } from "@/components/restaurante/pecas";
import { ResumoSemana } from "@/components/restaurante/resumo-semana";
import { RESTAURANTE_DEMO } from "@/lib/servidor/dados";
import { agora } from "@/lib/servidor/relogio";
import { carregarResultados } from "@/lib/servidor/simulacao";

export default function PaginaResultados() {
  return (
    <Suspense fallback={<Carregando />}>
      <Resultados />
    </Suspense>
  );
}

async function Resultados() {
  const r = await carregarResultados(await agora(), RESTAURANTE_DEMO);
  return (
    <>
      <Titulo titulo="Resultados" subtitulo={`Últimas ${r.dias / 7} semanas · quem recebeu o convite comparado com o grupo de controle`} />
      <PainelResultados r={r} resumo={r.teste.clientes > 0 ? <ResumoSemana /> : null} />
    </>
  );
}

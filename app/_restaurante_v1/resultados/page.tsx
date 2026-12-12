import { Suspense } from "react";
import { Carregando } from "@/components/app/pecas";
import { PainelResultados } from "@/components/restaurante/painel-resultados";
import { Titulo } from "@/components/restaurante/pecas";
import { ResumoSemana } from "@/components/restaurante/resumo-semana";
import { RESTAURANTE_DEMO } from "@/lib/servidor/dados";
import { io } from "next/cache";
import { carregarResultados } from "@/lib/servidor/simulacao";

export default function PaginaResultados() {
  return (
    <Suspense fallback={<Carregando />}>
      <Resultados />
    </Suspense>
  );
}

async function Resultados() {
  await io(); // resultados sempre na hora real, não na do relógio da demo
  const r = await carregarResultados(new Date(), RESTAURANTE_DEMO);
  return (
    <>
      <Titulo titulo="Resultados" subtitulo={`Últimas ${r.dias / 7} semanas · quem recebeu o convite comparado com o grupo de controle`} />
      <PainelResultados r={r} resumo={r.teste.clientes > 0 ? <ResumoSemana /> : null} />
    </>
  );
}

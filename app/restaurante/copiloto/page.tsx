import { Suspense } from "react";
import { Carregando } from "@/components/app/pecas";
import { Copiloto } from "@/components/restaurante/copiloto";
import { buscarOcupacao, buscarRestaurante, campanhaAtiva, RESTAURANTE_DEMO } from "@/lib/servidor/dados";
import { agora } from "@/lib/servidor/relogio";

export default function PaginaCopiloto() {
  return (
    <Suspense fallback={<Carregando />}>
      <Carregar />
    </Suspense>
  );
}

async function Carregar() {
  const momento = await agora();
  const [restaurante, ocupacoes, campanha] = await Promise.all([
    buscarRestaurante(RESTAURANTE_DEMO),
    buscarOcupacao(RESTAURANTE_DEMO),
    campanhaAtiva(RESTAURANTE_DEMO, momento),
  ]);
  if (!restaurante) return <p>Restaurante não encontrado. Rode o seed.</p>;
  return (
    <Copiloto
      financeiro={{ ticket_medio: restaurante.ticket_medio, custo_medio: restaurante.custo_medio, margem_minima: restaurante.margem_minima }}
      ocupacoes={ocupacoes}
      campanhaAtual={campanha}
    />
  );
}

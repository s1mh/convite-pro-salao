import { Suspense } from "react";
import { FalhasRestaurante, PonteCelular } from "@/components/restaurante/bastidores-restaurante";
import { Copiloto } from "@/components/restaurante/copiloto";
import { Carregando } from "@/components/restaurante/pecas";
import { camposEditaveis, type CampanhaEditavel } from "@/lib/regras/campanha";
import { buscarCardapio, buscarOcupacao, campanhaAtiva } from "@/lib/servidor/dados";
import { financeiro, restauranteDemo } from "@/lib/servidor/restaurante";
import { ajusteGuardado } from "@/lib/servidor/resumo";
import { idVisitante } from "@/lib/servidor/visitante";

export default function PaginaCopiloto({ searchParams }: PageProps<"/restaurante/copiloto">) {
  return (
    <Suspense fallback={<Carregando />}>
      <Carregar searchParams={searchParams} />
    </Suspense>
  );
}

async function Carregar({ searchParams }: Pick<PageProps<"/restaurante/copiloto">, "searchParams">) {
  const { falha, ajuste: idAjuste } = await searchParams;
  const r = await restauranteDemo();
  const [ocupacoes, cardapio, campanha] = await Promise.all([buscarOcupacao(r.id), buscarCardapio(r.id), campanhaAtiva(r.id, await idVisitante())]);
  const pratos = cardapio.filter((i) => i.categoria === "prato" && i.preco_salao !== null);
  const base: CampanhaEditavel = campanha
    ? camposEditaveis(campanha)
    : { dias: [], hora_inicio: 19, hora_fim: 22, item_2por1: pratos[0]?.id ?? "", dois_por_um_so_no_horario: true, bonus_tipo: "selo_dobro", bonus_item: null, selos_cartela: 5, premio_item: pratos[0]?.id ?? "", limite_diario: 10, teto_diario: 12 };
  // Falha de teste: 2 por 1 no prato mais caro, que a trava de margem bloqueia.
  const margem = falha === "margem";
  const maisCaro = [...pratos].sort((a, b) => b.preco_salao! - a.preco_salao!)[0];
  // "Ajustar no copiloto" em Resultados: abre com o ajuste da IA aplicado, se a campanha ainda é a mesma.
  const guardado = !margem && typeof idAjuste === "string" ? await ajusteGuardado(idAjuste.slice(0, 64)) : null;
  const ajuste = guardado && campanha && JSON.stringify(camposEditaveis(guardado.campanha_base)) === JSON.stringify(base) ? guardado : null;
  const inicial = margem && maisCaro ? { ...base, item_2por1: maisCaro.id } : ajuste ? ajuste.campanhaNova : base;
  return (
    <Copiloto
      key={margem ? "margem" : ajuste ? `ajuste-${ajuste.id}` : "normal"}
      financeiro={financeiro(r)}
      ocupacoes={ocupacoes}
      cardapio={cardapio}
      inicial={inicial}
      origemInicial={margem ? "margem" : ajuste ? "ajuste" : campanha?.visitante ? "sua" : "casa"}
      ajuste={ajuste ? { descricao: ajuste.resultado.descricao, motivo: ajuste.resultado.motivo } : null}
      falhas={
        <>
          <PonteCelular />
          <FalhasRestaurante />
        </>
      }
    />
  );
}

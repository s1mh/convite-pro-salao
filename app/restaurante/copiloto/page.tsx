import { Suspense } from "react";
import { FalhasRestaurante } from "@/components/restaurante/bastidores-restaurante";
import { Copiloto } from "@/components/restaurante/copiloto";
import { Carregando } from "@/components/restaurante/pecas";
import type { CampanhaEditavel } from "@/lib/regras/campanha";
import { buscarCardapio, buscarOcupacao, campanhaAtiva } from "@/lib/servidor/dados";
import { financeiro, restauranteDemo } from "@/lib/servidor/restaurante";
import { idVisitante } from "@/lib/servidor/visitante";

export default function PaginaCopiloto({ searchParams }: PageProps<"/restaurante/copiloto">) {
  return (
    <Suspense fallback={<Carregando />}>
      <Carregar searchParams={searchParams} />
    </Suspense>
  );
}

const campos = (c: CampanhaEditavel): CampanhaEditavel => ({
  dias: c.dias,
  hora_inicio: c.hora_inicio,
  hora_fim: c.hora_fim,
  item_2por1: c.item_2por1,
  dois_por_um_so_no_horario: c.dois_por_um_so_no_horario,
  bonus_tipo: c.bonus_tipo,
  bonus_item: c.bonus_item,
  selos_cartela: c.selos_cartela,
  premio_item: c.premio_item,
  limite_diario: c.limite_diario,
  teto_diario: c.teto_diario,
});

async function Carregar({ searchParams }: Pick<PageProps<"/restaurante/copiloto">, "searchParams">) {
  const { falha } = await searchParams;
  const r = await restauranteDemo();
  const [ocupacoes, cardapio, campanha] = await Promise.all([buscarOcupacao(r.id), buscarCardapio(r.id), campanhaAtiva(r.id, await idVisitante())]);
  const pratos = cardapio.filter((i) => i.categoria === "prato" && i.preco_salao !== null);
  const base: CampanhaEditavel = campanha
    ? campos(campanha)
    : { dias: [], hora_inicio: 19, hora_fim: 22, item_2por1: pratos[0]?.id ?? "", dois_por_um_so_no_horario: true, bonus_tipo: "selo_dobro", bonus_item: null, selos_cartela: 5, premio_item: pratos[0]?.id ?? "", limite_diario: 10, teto_diario: 12 };
  // Falha de teste: 2 por 1 no prato mais caro, que a trava de margem bloqueia.
  const margem = falha === "margem";
  const maisCaro = [...pratos].sort((a, b) => b.preco_salao! - a.preco_salao!)[0];
  const inicial = margem && maisCaro ? { ...base, item_2por1: maisCaro.id } : base;
  return (
    <Copiloto
      key={margem ? "margem" : "normal"}
      financeiro={financeiro(r)}
      ocupacoes={ocupacoes}
      cardapio={cardapio}
      inicial={inicial}
      origemInicial={margem ? "margem" : campanha?.visitante ? "sua" : "casa"}
      falhas={<FalhasRestaurante />}
    />
  );
}

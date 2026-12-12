// 6.3 Trava de margem das ofertas, para uma mesa de 2 pessoas no salão.
// Margem de 0 a 1. Cada oferta precisa ficar acima da margem mínima do restaurante.
import type { Campanha, Financeiro, ItemCardapio, Verificacao } from "./tipos";

const pct = (v: number) => `${Math.round(v * 100)}%`;
const reais = (v: number) => `R$ ${v.toFixed(2).replace(".", ",")}`;
const acima = (margem: number, f: Financeiro) => margem >= f.margem_minima - 1e-9;

// 2 por 1: um prato sai de graça. A conta compara o que sobra com o que a mesa pagou.
export function margemDoisPorUm(precoPratoGratis: number, f: Financeiro) {
  const pago = f.ticket_mesa - precoPratoGratis;
  return pago > 0 ? (pago - f.custo_mesa) / pago : -Infinity;
}

// Cortesia: o restaurante paga o custo do item, o cliente paga a mesa normal.
export function margemCortesia(custoItem: number, f: Financeiro) {
  return (f.ticket_mesa - f.custo_mesa - custoItem) / f.ticket_mesa;
}

// Selo em dobro: custa, por visita, um selo a mais, ou seja, custo do prêmio ÷ selos.
export function margemSeloDobro(custoPremio: number, selos: number, f: Financeiro) {
  return (f.ticket_mesa - f.custo_mesa - custoPremio / selos) / f.ticket_mesa;
}

// Prêmio da cartela: na visita do último selo, o item sai de graça.
export function margemPremio(custoPremio: number, f: Financeiro) {
  return margemCortesia(custoPremio, f);
}

export type Ofertas = Pick<Campanha, "item_2por1" | "bonus_tipo" | "bonus_item" | "selos_cartela" | "premio_item">;

// Confere cada oferta: item existe, tem a categoria certa e cabe na margem.
export function validarOfertas(o: Ofertas, cardapio: ItemCardapio[], f: Financeiro) {
  const achar = (id: string | null) => cardapio.find((i) => i.id === id) ?? null;
  const prato = achar(o.item_2por1);
  const bonus = achar(o.bonus_item);
  const premio = achar(o.premio_item);
  const v: Verificacao[] = [];
  const margens: { dois_por_um: number | null; bonus: number | null; premio: number | null } = { dois_por_um: null, bonus: null, premio: null };

  // 2 por 1: prato principal servido no salão.
  if (!prato || prato.categoria !== "prato" || prato.preco_salao === null) {
    v.push({ regra: "dois_por_um_item", ok: false, detalhe: "O 2 por 1 precisa ser um prato principal do cardápio do salão" });
  } else {
    const m = (margens.dois_por_um = margemDoisPorUm(prato.preco_salao, f));
    v.push({
      regra: "dois_por_um_margem",
      ok: acima(m, f),
      detalhe: acima(m, f)
        ? `2 por 1 na ${prato.nome.toLowerCase()}: margem de ${pct(m)}, acima do mínimo de ${pct(f.margem_minima)}`
        : `2 por 1 na ${prato.nome.toLowerCase()} derruba a margem para ${pct(m)}, abaixo do mínimo de ${pct(f.margem_minima)}. Escolha um prato mais barato`,
    });
  }

  // Bônus do horário tranquilo.
  if (o.bonus_tipo === "cortesia") {
    if (!bonus || bonus.categoria === "prato") {
      v.push({ regra: "bonus_item", ok: false, detalhe: "A cortesia precisa ser uma bebida, entrada ou sobremesa do cardápio" });
    } else {
      const m = (margens.bonus = margemCortesia(bonus.custo, f));
      v.push({
        regra: "bonus_margem",
        ok: acima(m, f),
        detalhe: acima(m, f)
          ? `Cortesia de ${bonus.nome.toLowerCase()} (custo ${reais(bonus.custo)}): margem de ${pct(m)}`
          : `A cortesia de ${bonus.nome.toLowerCase()} deixa a margem em ${pct(m)}, abaixo de ${pct(f.margem_minima)}`,
      });
    }
  }

  // Cartela e prêmio.
  const selosOk = Number.isInteger(o.selos_cartela) && o.selos_cartela >= 3 && o.selos_cartela <= 10;
  v.push({ regra: "selos", ok: selosOk, detalhe: selosOk ? `Cartela de ${o.selos_cartela} selos` : "A cartela precisa ter de 3 a 10 selos" });
  if (!premio || premio.preco_salao === null) {
    v.push({ regra: "premio_item", ok: false, detalhe: "O prêmio precisa ser um item do cardápio do salão" });
  } else {
    const m = (margens.premio = margemPremio(premio.custo, f));
    v.push({
      regra: "premio_margem",
      ok: acima(m, f),
      detalhe: acima(m, f)
        ? `Prêmio ${premio.nome.toLowerCase()} (custo ${reais(premio.custo)}): margem de ${pct(m)} na visita do prêmio`
        : `O prêmio ${premio.nome.toLowerCase()} deixa a margem em ${pct(m)} na visita do prêmio, abaixo de ${pct(f.margem_minima)}`,
    });
    if (o.bonus_tipo === "selo_dobro" && selosOk) {
      const md = (margens.bonus = margemSeloDobro(premio.custo, o.selos_cartela, f));
      v.push({
        regra: "bonus_margem",
        ok: acima(md, f),
        detalhe: acima(md, f)
          ? `Selo em dobro custa ${reais(premio.custo / o.selos_cartela)} por visita: margem de ${pct(md)}`
          : `Selo em dobro deixa a margem em ${pct(md)}, abaixo de ${pct(f.margem_minima)}`,
      });
    }
  }
  if (o.bonus_tipo === "cortesia" && bonus && premio) {
    const diferentes = bonus.id !== premio.id;
    v.push({
      regra: "premio_diferente",
      ok: diferentes,
      detalhe: diferentes ? "Prêmio da cartela diferente da cortesia" : "O prêmio da cartela não pode ser o mesmo item da cortesia",
    });
  }
  return { ok: v.every((x) => x.ok), verificacoes: v, margens };
}

// A IA sugere os itens da campanha; o código confere e troca o que não serve,
// sempre por outro item do cardápio, e diz o que mudou (seção 7.1).
export function ajustarSugestaoOfertas(sugestao: Ofertas, cardapio: ItemCardapio[], f: Financeiro) {
  const motivos: string[] = [];
  const o: Ofertas = { ...sugestao };
  const doSalao = cardapio.filter((i) => i.preco_salao !== null);
  const nome = (id: string | null) => cardapio.find((i) => i.id === id)?.nome ?? "item fora do cardápio";

  // 2 por 1: entre os pratos que cabem na margem, o mais caro (mais atraente).
  const pratosOk = doSalao.filter((i) => i.categoria === "prato" && acima(margemDoisPorUm(i.preco_salao!, f), f));
  if (!pratosOk.some((i) => i.id === o.item_2por1)) {
    const troca = [...pratosOk].sort((a, b) => b.preco_salao! - a.preco_salao!)[0];
    motivos.push(`2 por 1: ${nome(o.item_2por1)} não serve; trocado por ${troca?.nome ?? "nenhum prato (nenhum cabe na margem)"}`);
    o.item_2por1 = troca?.id ?? "";
  }

  // Selos entre 3 e 10.
  const selos = Math.min(10, Math.max(3, Math.round(Number(o.selos_cartela) || 5)));
  if (selos !== o.selos_cartela) motivos.push(`Cartela ajustada para ${selos} selos`);
  o.selos_cartela = selos;

  // Prêmio: item do salão que cabe na margem.
  const premiosOk = doSalao.filter((i) => acima(margemPremio(i.custo, f), f));
  if (!premiosOk.some((i) => i.id === o.premio_item)) {
    const troca = [...premiosOk].sort((a, b) => b.preco_salao! - a.preco_salao!)[0];
    motivos.push(`Prêmio: ${nome(o.premio_item)} não serve; trocado por ${troca?.nome ?? "nenhum item"}`);
    o.premio_item = troca?.id ?? "";
  }

  // Cortesia: bebida, entrada ou sobremesa que cabe na margem e não é o prêmio.
  if (o.bonus_tipo === "cortesia") {
    const cortesiasOk = doSalao.filter((i) => i.categoria !== "prato" && i.id !== o.premio_item && acima(margemCortesia(i.custo, f), f));
    if (!cortesiasOk.some((i) => i.id === o.bonus_item)) {
      const troca = [...cortesiasOk].sort((a, b) => a.custo - b.custo)[0];
      motivos.push(`Cortesia: ${nome(o.bonus_item)} não serve; trocada por ${troca?.nome ?? "nenhum item"}`);
      o.bonus_item = troca?.id ?? null;
    }
  } else {
    o.bonus_item = null;
  }
  return { ofertas: o, ajustado: motivos.length > 0, motivos };
}

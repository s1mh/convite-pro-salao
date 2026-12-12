// 6.3 Valor do desconto e trava de margem.
import { REGRAS } from "./config";
import type { Verificacao } from "./tipos";

export type Financeiro = {
  ticket_medio: number; // ticket médio do salão
  custo_medio: number;
  margem_minima: number; // de 0 a 1
};

const centavos = (v: number) => Math.round(v * 100) / 100;

// Margem que sobra depois do desconto, de 0 a 1.
export function margemDepoisDoDesconto(desconto: number, f: Financeiro) {
  return (f.ticket_medio - f.custo_medio - desconto) / f.ticket_medio;
}

// Maior desconto que ainda respeita a margem mínima.
export function limiteDescontoPelaMargem(f: Financeiro) {
  return Math.max(0, centavos(f.ticket_medio - f.custo_medio - f.margem_minima * f.ticket_medio));
}

// Valida o desconto de uma campanha. Se não passar, a campanha é bloqueada com o motivo.
export function validarDesconto(desconto: number, descontoMaximo: number, f: Financeiro) {
  const margem = margemDepoisDoDesconto(desconto, f);
  const verificacoes: Verificacao[] = [
    { regra: "desconto_positivo", ok: desconto > 0, detalhe: desconto > 0 ? `Desconto de R$ ${desconto}` : "O desconto precisa ser maior que zero" },
    {
      regra: "desconto_maximo",
      ok: desconto <= descontoMaximo,
      detalhe: desconto <= descontoMaximo ? `Dentro do teto de R$ ${descontoMaximo} por visita` : `Passa do teto de R$ ${descontoMaximo} por visita`,
    },
    {
      regra: "margem_minima",
      ok: margem >= f.margem_minima - 1e-9,
      detalhe:
        margem >= f.margem_minima - 1e-9
          ? `Margem de ${Math.round(margem * 100)}%, acima do mínimo de ${Math.round(f.margem_minima * 100)}%`
          : `Margem de ${Math.round(margem * 100)}% fica abaixo do mínimo de ${Math.round(f.margem_minima * 100)}%. O desconto máximo é R$ ${limiteDescontoPelaMargem(f).toFixed(2).replace(".", ",")}`,
    },
  ];
  return { ok: verificacoes.every((v) => v.ok), margem, verificacoes };
}

// A IA sugere um valor; o sistema ajusta para o limite permitido e diz o que mudou.
export function ajustarSugestao(sugerido: number, descontoMaximo: number, f: Financeiro) {
  const inteiros = REGRAS.desconto.arredondarParaReaisInteiros;
  const limiteBruto = Math.min(descontoMaximo, limiteDescontoPelaMargem(f));
  const limite = inteiros ? Math.floor(limiteBruto) : limiteBruto;
  const motivos: string[] = [];

  if (!Number.isFinite(sugerido) || sugerido <= 0) {
    motivos.push("A sugestão não era um valor válido. O restaurante precisa escolher o desconto");
    return { valor: 0, ajustado: true, motivos, limite };
  }
  if (limite <= 0) {
    motivos.push(`Com margem mínima de ${Math.round(f.margem_minima * 100)}%, não há espaço para desconto`);
    return { valor: 0, ajustado: true, motivos, limite };
  }

  let valor = sugerido;
  if (inteiros && valor !== Math.floor(valor)) {
    valor = Math.floor(valor);
    motivos.push(`Arredondado para R$ ${valor}`);
  }
  if (valor > limite) {
    motivos.push(
      limite === Math.floor(descontoMaximo) && descontoMaximo <= limiteDescontoPelaMargem(f)
        ? `A sugestão de R$ ${sugerido} passava do teto de R$ ${descontoMaximo} e foi ajustada para R$ ${limite}`
        : `A sugestão de R$ ${sugerido} derrubava a margem abaixo de ${Math.round(f.margem_minima * 100)}% e foi ajustada para R$ ${limite}`,
    );
    valor = limite;
  }
  return { valor, ajustado: valor !== sugerido, motivos, limite };
}

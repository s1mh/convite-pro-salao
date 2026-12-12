"use server";
// Ações do restaurante. Toda chamada à IA acontece aqui, no servidor.
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { analisarSalao } from "@/lib/ia/diagnostico";
import { gerarMateriais } from "@/lib/ia/materiais";
import { resumirSemana, type Numero } from "@/lib/ia/resumo";
import { carregarResultados } from "@/lib/servidor/simulacao";
import { buscarOcupacao, buscarRestaurante, campanhaAtiva, RESTAURANTE_DEMO } from "@/lib/servidor/dados";
import { agora } from "@/lib/servidor/relogio";
import { aprovarCampanha, clientesProximos, salvarMateriais } from "@/lib/servidor/restaurante";

async function restauranteDemo() {
  const r = await buscarRestaurante(RESTAURANTE_DEMO);
  if (!r) throw new Error("Restaurante da demo não encontrado. Rode o seed.");
  return r;
}

export async function analisarMeuSalao(descontoMaximo: number) {
  const valor = z.number().positive().max(500).parse(descontoMaximo);
  const r = await restauranteDemo();
  const [ocupacoes, proximos] = await Promise.all([buscarOcupacao(r.id), clientesProximos(r, await agora())]);
  return analisarSalao(r, ocupacoes, proximos, valor);
}

const esquemaCampanha = z.object({
  dias: z.array(z.number().int().min(0).max(6)).max(7),
  hora_inicio: z.number().int().min(0).max(23),
  hora_fim: z.number().int().min(1).max(24),
  desconto_reais: z.number().min(0).max(500),
  desconto_maximo: z.number().min(0).max(500),
  validade_dias: z.number().int().min(0).max(365),
  limite_diario: z.number().int().min(0).max(1000),
  teto_diario_usos: z.number().int().min(0).max(1000),
});

export async function aprovarMinhaCampanha(entrada: z.input<typeof esquemaCampanha>, explicacaoIa: string | null) {
  const campanha = esquemaCampanha.parse(entrada);
  const r = await restauranteDemo();
  const resultado = await aprovarCampanha(r, await buscarOcupacao(r.id), campanha, explicacaoIa?.slice(0, 1000) ?? null, await agora());
  if (!resultado.ok) return { ok: false as const, verificacoes: resultado.verificacoes };
  await salvarMateriais(resultado.campanha.id, await gerarMateriais(r, resultado.campanha));
  redirect("/restaurante/materiais");
}

export async function gerarMateriaisDeNovo() {
  const r = await restauranteDemo();
  const campanha = await campanhaAtiva(r.id, await agora());
  if (!campanha) return;
  await salvarMateriais(campanha.id, await gerarMateriais(r, campanha));
  refresh();
}

export async function resumirMinhaSemana() {
  const r = await restauranteDemo();
  const momento = await agora();
  const [campanha, n] = await Promise.all([campanhaAtiva(r.id, momento), carregarResultados(new Date(), r.id)]);
  // A IA recebe só números prontos, calculados pelo código (seção 7.4).
  const numeros: Numero[] = [
    { rotulo: "Visitas a mais geradas pelo convite", valor: n.visitasAMais ?? 0 },
    { rotulo: "Taxa de visita de quem recebeu o convite", valor: n.teste.taxaVisita ?? 0, formato: "pct" },
    { rotulo: "Taxa de visita do grupo de controle (sem convite)", valor: n.controle.taxaVisita ?? 0, formato: "pct" },
    { rotulo: "Variação do delivery de quem recebeu, contra o controle", valor: n.variacaoDelivery ?? 0, formato: "pct" },
    { rotulo: "Clientes que receberam o convite", valor: n.funil.convidados },
    { rotulo: "Clientes que salvaram o convite", valor: n.funil.salvaram },
    { rotulo: "Visitas em horário ocioso", valor: n.eficiencia.taxa ?? 0, formato: "pct" },
    { rotulo: "Total dado em descontos", valor: n.totalDescontos, formato: "reais" },
    { rotulo: "Custo por visita a mais", valor: n.custoPorVisitaAMais ?? 0, formato: "reais" },
    { rotulo: "Check-ins suspeitos", valor: n.suspeitos.length },
  ];
  return resumirSemana(r.nome, campanha, numeros, { semanas: n.dias / 7, simulado: n.simulado });
}

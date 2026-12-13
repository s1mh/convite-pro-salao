"use server";
// Ações do app do cliente e dos atalhos dos bastidores. Rodam no servidor; o navegador só chama.
import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CENARIOS, COOKIE_FALHA, COOKIE_RECUSA, lerCenario, lerFalha } from "@/lib/demo/cenarios";
import { REGRAS } from "@/lib/regras/config";
import { instanteLocal, proximaJanela } from "@/lib/regras/horario";
import { caminhoCheckin } from "@/lib/regras/qr";
import { realizarCheckin, type PortaPedida } from "@/lib/servidor/checkin";
import { conviteDepoisDoPedido, salvarBeneficio } from "@/lib/servidor/convites";
import { buscarItem, buscarRestaurante, campanhaAtiva, RESTAURANTE_DEMO, TAXA_SERVICO } from "@/lib/servidor/dados";
import { proximo } from "@/lib/servidor/demo";
import { mensagemLimite, permitido } from "@/lib/servidor/limite";
import { agora, COOKIE_RELOGIO } from "@/lib/servidor/relogio";
import { db, ou } from "@/lib/servidor/supabase";
import { apagarCopiasDoVisitante, clienteDemo, COOKIE_CENARIO, idVisitante } from "@/lib/servidor/visitante";

const OPCOES = { path: "/", sameSite: "lax" as const, httpOnly: true, maxAge: 60 * 60 * 24 * 7 };

// ---------- pedido de delivery (telas 1 a 6) ----------

const esquemaPedido = z.object({
  loja: z.string().min(1).max(60),
  item: z.string().min(1).max(60),
  qtd: z.coerce.number().int().min(1).max(9),
  entrega: z.enum(["padrao", "rapida"]),
});

export async function fazerPedido(formData: FormData) {
  const d = esquemaPedido.parse(Object.fromEntries(formData));
  if (!(await permitido("pedido"))) redirect(`/app/pagamento?loja=${d.loja}&item=${d.item}&qtd=${d.qtd}&aviso=limite`);
  const [momento, cliente, restaurante, item] = await Promise.all([agora(), clienteDemo(), buscarRestaurante(d.loja), buscarItem(d.item)]);
  if (!restaurante || !item || item.restaurant_id !== restaurante.id || item.preco_delivery === null) throw new Error("Item não encontrado.");
  const taxaEntrega = d.entrega === "rapida" ? restaurante.taxa_entrega + 4 : restaurante.taxa_entrega;
  const novo = ou(
    await db()
      .from("delivery_orders")
      .insert({
        customer_id: cliente,
        restaurant_id: restaurante.id,
        criado_em: momento.toISOString(),
        status: "confirmado",
        subtotal: Math.round(item.preco_delivery * d.qtd * 100) / 100,
        taxa_entrega: taxaEntrega,
        taxa_servico: TAXA_SERVICO,
        cupom: 0,
        itens: [{ menu_item_id: item.id, nome: item.nome, preco: item.preco_delivery, quantidade: d.qtd }],
      })
      .select("id")
      .single(),
    "gravar pedido",
  ) as { id: string };
  // O convite é decidido só depois do pedido confirmado (nunca antes).
  await conviteDepoisDoPedido(novo.id, momento);
  redirect(`/app/pedido/${novo.id}?novo=1`);
}

// ---------- Comer Fora (telas 8 a 10) ----------

export async function salvar(formData: FormData) {
  const id = z.string().min(1).max(60).parse(formData.get("convite"));
  await salvarBeneficio(id, await clienteDemo(), await agora());
  refresh();
}

const esquemaCheckin = z.object({
  restaurante: z.string().min(1).max(60),
  porta: z.enum(["qr_mesa", "botao_app"]),
  t: z.string().max(64).optional(),
  palavra: z.string().max(40).optional(),
  registro: z.literal("on").optional(),
  marketing: z.literal("on").optional(),
});

export type EstadoCheckin = { erro: string; motivo: string; vez: number } | null;

export async function fazerCheckin(anterior: EstadoCheckin, formData: FormData): Promise<EstadoCheckin> {
  const d = esquemaCheckin.safeParse(Object.fromEntries(formData));
  const vez = (anterior?.vez ?? 0) + 1;
  if (!d.success) return { erro: "Não conseguimos ler os dados. Tente de novo.", motivo: "invalido", vez };
  if (!(await permitido("checkin"))) return { erro: mensagemLimite("checkin"), motivo: "limite", vez };
  const loja = await cookies();
  const falha = lerFalha(loja.get(COOKIE_FALHA)?.value);
  const porta: PortaPedida = d.data.porta === "qr_mesa" ? { tipo: "qr_mesa", token: d.data.t ?? "" } : { tipo: "botao_app" };
  const r = await realizarCheckin({
    clienteId: await clienteDemo(),
    restauranteId: d.data.restaurante,
    porta,
    palavra: d.data.palavra ?? "",
    registroVisita: d.data.registro === "on",
    marketing: d.data.marketing === "on",
    agora: await agora(),
    falha,
  });
  // A falha da demo vale para uma tentativa. A última recusa fica para os bastidores explicarem.
  loja.delete(COOKIE_FALHA);
  if (!r.ok) {
    loja.set(COOKIE_RECUSA, JSON.stringify({ motivo: r.motivo, erro: r.erro, falha }), { ...OPCOES, maxAge: 600 });
    refresh();
    return { erro: r.erro, motivo: r.motivo, vez };
  }
  loja.delete(COOKIE_RECUSA);
  redirect(`/app/visita/${r.checkinId}`);
}

// ---------- bastidores: cenários, relógio, atalhos e falhas ----------

function inicioDoCenario(id: keyof typeof CENARIOS) {
  return CENARIOS[id].comeca === "qr" ? caminhoCheckin(RESTAURANTE_DEMO, process.env.QR_SECRET ?? "") : "/app";
}

export async function escolherCenario(formData: FormData) {
  const id = lerCenario(String(formData.get("cenario") ?? ""));
  const loja = await cookies();
  loja.set(COOKIE_CENARIO, id, { ...OPCOES, maxAge: 60 * 60 * 24 * 30 });
  loja.delete(COOKIE_FALHA);
  loja.delete(COOKIE_RECUSA);
  const r = CENARIOS[id].relogio;
  if (r) loja.set(COOKIE_RELOGIO, proximo(r.dia, r.hora, r.minuto, new Date()).toISOString(), OPCOES);
  else loja.delete(COOKIE_RELOGIO);
  redirect(inicioDoCenario(id));
}

export async function definirRelogio(formData: FormData) {
  const loja = await cookies();
  if (formData.get("real") === "1") loja.delete(COOKIE_RELOGIO);
  else {
    const { data, hora } = z
      .object({ data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), hora: z.coerce.number().int().min(0).max(23) })
      .parse({ data: formData.get("data"), hora: formData.get("hora") });
    loja.set(COOKIE_RELOGIO, instanteLocal(data, hora).toISOString(), OPCOES);
  }
  refresh();
}

// "Ir ao salão": leva o relógio para o próximo horário tranquilo da campanha (ex.: terça 19h41)
// e abre o QR do salão, como se o cliente tivesse chegado e sentado.
export async function irAoSalao() {
  const [momento, campanha] = await Promise.all([agora(), campanhaAtiva(RESTAURANTE_DEMO, await idVisitante())]);
  const janela = campanha ? proximaJanela(new Date(momento.getTime() + 60 * 60 * 1000), campanha, REGRAS.convite.horizonteDias + 1) : null;
  if (janela) (await cookies()).set(COOKIE_RELOGIO, new Date(janela.inicio.getTime() + 41 * 60000).toISOString(), OPCOES);
  redirect(caminhoCheckin(RESTAURANTE_DEMO, process.env.QR_SECRET ?? ""));
}

export async function escanearQr() {
  redirect(caminhoCheckin(RESTAURANTE_DEMO, process.env.QR_SECRET ?? ""));
}

export async function ligarFalha(formData: FormData) {
  const falha = lerFalha(String(formData.get("falha") ?? ""));
  const loja = await cookies();
  if (!falha) {
    loja.delete(COOKIE_FALHA);
    refresh();
    return;
  }
  loja.set(COOKIE_FALHA, falha, { ...OPCOES, maxAge: 60 * 30 });
  // GPS: a falha só existe na porta do botão "Check-in" da página do restaurante.
  redirect(falha === "gps_longe" ? `/app/comer-fora/${RESTAURANTE_DEMO}/checkin` : caminhoCheckin(RESTAURANTE_DEMO, process.env.QR_SECRET ?? ""));
}

// "Ver no celular do Lucas" (bastidores do restaurante): recomeça o cenário 1 do zero, para o
// próximo pedido gerar um convite novo com a campanha que o visitante acabou de aprovar.
// Sem isso, a regra de um convite a cada 7 dias esconderia o convite novo.
export async function verNoCelular() {
  if (!(await permitido("recomecar"))) redirect("/app?aviso=limite");
  const visitante = await idVisitante();
  if (visitante) await apagarCopiasDoVisitante(visitante, { manterCampanha: true });
  const loja = await cookies();
  loja.set(COOKIE_CENARIO, "lucas", { ...OPCOES, maxAge: 60 * 60 * 24 * 30 });
  loja.delete(COOKIE_FALHA);
  loja.delete(COOKIE_RECUSA);
  loja.delete(COOKIE_RELOGIO);
  redirect(inicioDoCenario("lucas"));
}

// "Recomeçar minha demo": apaga só as cópias deste visitante e volta ao começo do cenário.
export async function recomecarDemo() {
  if (!(await permitido("recomecar"))) redirect("/app?aviso=limite");
  const visitante = await idVisitante();
  if (visitante) await apagarCopiasDoVisitante(visitante);
  const loja = await cookies();
  loja.delete(COOKIE_FALHA);
  loja.delete(COOKIE_RECUSA);
  const id = lerCenario(loja.get(COOKIE_CENARIO)?.value);
  const r = CENARIOS[id].relogio;
  if (r) loja.set(COOKIE_RELOGIO, proximo(r.dia, r.hora, r.minuto, new Date()).toISOString(), OPCOES);
  else loja.delete(COOKIE_RELOGIO);
  redirect(inicioDoCenario(id));
}

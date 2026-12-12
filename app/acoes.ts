"use server";
// Ações do cliente e do relógio da demo. Rodam no servidor; o navegador só chama.
import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { dentroDaJanela, instanteLocal, proximaJanela } from "@/lib/regras/horario";
import { caminhoCheckin } from "@/lib/regras/qr";
import { MESA_DEMO } from "@/lib/servidor/demo";
import { realizarCheckin, type RespostaCheckin } from "@/lib/servidor/checkin";
import { conviteDepoisDoPedido } from "@/lib/servidor/convites";
import { buscarCampanha, buscarConvite, buscarRestaurante, RESTAURANTE_DEMO, ultimoPedido } from "@/lib/servidor/dados";
import { mensagemLimite, permitido } from "@/lib/servidor/limite";
import { clienteDemo, idVisitante, PREFIXO_VISITANTE } from "@/lib/servidor/visitante";
import { agora, COOKIE_RELOGIO } from "@/lib/servidor/relogio";
import { db, ou } from "@/lib/servidor/supabase";

const TAXA_SERVICO = 0.99;

// "Pedir de novo": repete o último pedido do Lucas na Forno da Vila e decide o convite.
export async function fazerPedido() {
  if (!(await permitido("pedido"))) redirect("/cliente?aviso=limite");
  const momento = await agora();
  const cliente = await clienteDemo();
  const [anterior, restaurante] = await Promise.all([ultimoPedido(cliente, RESTAURANTE_DEMO), buscarRestaurante(RESTAURANTE_DEMO)]);
  if (!anterior || !restaurante) throw new Error("Pedido anterior não encontrado. Rode o seed.");
  const novo = ou(
    await db()
      .from("delivery_orders")
      .insert({
        customer_id: cliente,
        restaurant_id: RESTAURANTE_DEMO,
        criado_em: momento.toISOString(),
        status: "confirmado",
        subtotal: anterior.subtotal,
        taxa_entrega: restaurante.taxa_entrega,
        taxa_servico: TAXA_SERVICO,
        cupom: anterior.cupom,
        itens: anterior.itens,
      })
      .select("id")
      .single(),
    "gravar pedido",
  ) as { id: string };
  // O convite é decidido só depois do pedido confirmado (nunca antes).
  await conviteDepoisDoPedido(novo.id, momento);
  redirect(`/cliente/pedido/${novo.id}`);
}

export async function aceitarConvite(formData: FormData) {
  const id = z.string().min(1).parse(formData.get("id"));
  const convite = await buscarConvite(id);
  if (!convite || convite.customer_id !== (await clienteDemo())) throw new Error("Convite não encontrado.");
  if (convite.status === "mostrado") {
    const momento = await agora();
    ou(await db().from("invites").update({ status: "aceito", aceito_em: momento.toISOString() }).eq("id", id).select("id"), "aceitar convite");
  }
  refresh();
}

// Relógio da demo: guarda o momento simulado num cookie. "real" volta para a hora real.
export async function definirRelogio(formData: FormData) {
  const loja = await cookies();
  if (formData.get("real") === "1") {
    loja.delete(COOKIE_RELOGIO);
  } else {
    const { data, hora } = z
      .object({ data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), hora: z.coerce.number().int().min(0).max(23) })
      .parse({ data: formData.get("data"), hora: formData.get("hora") });
    loja.set(COOKIE_RELOGIO, instanteLocal(data, hora).toISOString(), { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 7 });
  }
  refresh();
}

const esquemaCheckin = z.object({
  mesaId: z.string().min(1).max(80),
  token: z.string().min(1).max(64),
  registroVisita: z.literal("on").optional(),
  marketing: z.literal("on").optional(),
  palavra: z.string().max(40).optional(),
});

export async function fazerCheckin(_anterior: RespostaCheckin | null, formData: FormData): Promise<RespostaCheckin> {
  const dados = esquemaCheckin.safeParse(Object.fromEntries(formData));
  if (!dados.success) return { ok: false, erro: "Não conseguimos ler o QR. Tente de novo." };
  if (!(await permitido("checkin"))) return { ok: false, erro: mensagemLimite("checkin") };
  return realizarCheckin({
    mesaId: dados.data.mesaId,
    token: dados.data.token,
    clienteId: await clienteDemo(),
    registroVisita: dados.data.registroVisita === "on",
    marketing: dados.data.marketing === "on",
    palavra: dados.data.palavra ?? "",
    agora: await agora(),
  });
}

// Atalho da demo: leva o relógio para a próxima janela da campanha (por exemplo, terça 19h)
// e abre o QR da mesa 7, como se o cliente tivesse chegado ao salão.
export async function simularIdaAoSalao(formData: FormData) {
  const id = z.string().min(1).parse(formData.get("id"));
  const convite = await buscarConvite(id);
  if (!convite || convite.customer_id !== (await clienteDemo())) throw new Error("Convite não encontrado.");
  const campanha = await buscarCampanha(convite.campaign_id);
  const momento = await agora();
  if (campanha && !dentroDaJanela(momento, campanha)) {
    const janela = proximaJanela(momento, campanha, 8);
    if (janela) {
      const meio = Math.min(janela.inicio.getTime() + 60 * 60 * 1000, janela.fim.getTime() - 30 * 60 * 1000);
      (await cookies()).set(COOKIE_RELOGIO, new Date(meio).toISOString(), { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 7 });
    }
  }
  redirect(caminhoCheckin(MESA_DEMO, process.env.QR_SECRET!));
}

// "Recomeçar minha demo": apaga só o Lucas deste visitante. Pedidos, convites, check-ins,
// usos e consentimentos dele saem junto (on delete cascade). Na próxima página, o servidor
// cria uma cópia nova do Lucas do seed e o convite pode aparecer de novo.
// Não mexe no Lucas do seed nem no que os outros avaliadores estão testando.
export async function recomecarDemo() {
  if (!(await permitido("recomecar"))) redirect("/cliente?aviso=limite");
  const visitante = await idVisitante();
  if (visitante) ou(await db().from("customers").delete().eq("id", PREFIXO_VISITANTE + visitante).select("id"), "apagar Lucas do visitante");
  (await cookies()).delete(COOKIE_RELOGIO);
  redirect("/cliente?aviso=recomecou");
}

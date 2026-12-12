// Check-in no salão (6.5) com consentimento (6.7), pelas duas portas: QR da mesa ou botão
// "Check-in" (GPS). A decisão é da regra avaliarCheckin; aqui só buscamos os dados e gravamos.
import "server-only";
import { avaliarCheckin, validadeCartela, type EntradaCheckin, type Porta, type ResultadoCheckin } from "@/lib/regras/beneficios";
import { avaliarConsentimento } from "@/lib/regras/consentimento";
import { conferirPalavra } from "@/lib/regras/palavra";
import { verificarTokenMesa } from "@/lib/regras/qr";
import type { Falha } from "@/lib/demo/cenarios";
import { conviteDeVolta } from "./convites";
import {
  buscarCliente,
  buscarMesa,
  buscarRestaurante,
  campanhaAtiva,
  visitanteDoCliente,
  cartelaAberta,
  chavePalavra,
  checkinHoje,
  conviteAberto,
  contasNoAparelhoHoje,
  tentativasPalavra,
  usoDoisPorUm,
  usosHoje,
  type CampanhaCompleta,
  type Cliente,
  type Convite,
  type Restaurante,
} from "./dados";
import { db, ou } from "./supabase";

// GPS simulado na demo: no salão, o aparelho está a 35 m; com a falha ligada, a 450 m.
export const GPS_NO_SALAO_M = 35;
export const GPS_LONGE_M = 450;

export type PortaPedida = { tipo: "qr_mesa"; mesaId: string; token: string } | { tipo: "botao_app" };

export type ContextoSalao = {
  cliente: Cliente;
  restaurante: Restaurante;
  campanha: CampanhaCompleta | null;
  convite: Convite | null; // convite salvo (ou só mostrado) nesta campanha
  mesa: { id: string; numero: number } | null;
  entrada: Omit<EntradaCheckin, "palavra" | "consentiuRegistroVisita">;
  tentativas: number;
};

// Lê tudo o que a regra precisa. Serve para a prévia da tela 9 e para o check-in de verdade.
export async function lerContextoSalao(e: {
  clienteId: string;
  restauranteId: string;
  porta: PortaPedida;
  agora: Date;
  falha: Falha | null;
}): Promise<ContextoSalao | null> {
  const [cliente, restaurante, campanha] = await Promise.all([
    buscarCliente(e.clienteId),
    buscarRestaurante(e.restauranteId),
    campanhaAtiva(e.restauranteId, visitanteDoCliente(e.clienteId)),
  ]);
  if (!cliente || !restaurante) return null;

  let porta: Porta;
  let mesa: ContextoSalao["mesa"] = null;
  if (e.porta.tipo === "qr_mesa") {
    const tokenValido = verificarTokenMesa(e.porta.mesaId, e.porta.token, process.env.QR_SECRET ?? "");
    const m = tokenValido ? await buscarMesa(e.porta.mesaId) : null;
    mesa = m && { id: m.id, numero: m.numero };
    porta = { tipo: "qr_mesa", tokenValido, mesaDoRestaurante: m?.restaurant_id === restaurante.id };
  } else {
    porta = { tipo: "botao_app", distanciaM: e.falha === "gps_longe" ? GPS_LONGE_M : GPS_NO_SALAO_M };
  }

  const [convite, doisPorUm, hoje, usos, contas, cartela, tentativas] = await Promise.all([
    campanha ? conviteAberto(cliente.id, campanha.id) : Promise.resolve(null),
    usoDoisPorUm(cliente.id, restaurante.id),
    checkinHoje(cliente.id, restaurante.id, e.agora),
    usosHoje(restaurante.id, e.agora),
    contasNoAparelhoHoje(cliente.device_id, e.agora),
    cartelaAberta(cliente.id, restaurante.id),
    tentativasPalavra(cliente.id, e.agora),
  ]);
  contas.add(cliente.id);

  return {
    cliente,
    restaurante,
    campanha,
    convite,
    mesa,
    tentativas,
    entrada: {
      agora: e.agora,
      restaurante: { usa_palavra_do_dia: restaurante.usa_palavra_do_dia, raio_gps_m: restaurante.raio_gps_m },
      porta,
      campanha,
      // Só o benefício salvo vale na hora do check-in (o convite só mostrado ainda não foi guardado).
      beneficioSalvo: convite && convite.status === "salvo" ? { tipo: convite.tipo, status: convite.status, expira_em: convite.expira_em } : null,
      jaUsouDoisPorUm: !!doisPorUm || e.falha === "dois_por_um_usado",
      jaFezCheckinHoje: hoje,
      usosHojeNoRestaurante: usos,
      contasNoAparelhoHoje: contas.size,
      cartelaAberta: cartela && { selos: cartela.selos, necessarios: cartela.selos_necessarios, valida_ate: cartela.valida_ate },
    },
  };
}

// Prévia da tela 9: o que esta visita daria se o check-in passar.
export function previaDaVisita(ctx: ContextoSalao) {
  return avaliarCheckin({ ...ctx.entrada, palavra: { correta: true, tentativasHoje: 0 }, consentiuRegistroVisita: true });
}

export type RespostaCheckin = { ok: false; motivo: ResultadoCheckin["motivo"]; erro: string } | { ok: true; checkinId: string };

export async function realizarCheckin(e: {
  clienteId: string;
  restauranteId: string;
  porta: PortaPedida;
  palavra: string;
  registroVisita: boolean;
  marketing: boolean;
  agora: Date;
  falha: Falha | null;
}): Promise<RespostaCheckin> {
  const ctx = await lerContextoSalao(e);
  if (!ctx) return { ok: false, motivo: "qr_invalido", erro: "Restaurante não encontrado." };
  const { cliente, restaurante, campanha, convite, entrada } = ctx;

  const palavraCerta =
    e.falha !== "palavra_errada" && conferirPalavra(e.palavra, restaurante.id, e.agora, process.env.QR_SECRET ?? "");
  const resultado = avaliarCheckin({
    ...entrada,
    palavra: restaurante.usa_palavra_do_dia ? { correta: palavraCerta, tentativasHoje: ctx.tentativas } : null,
    consentiuRegistroVisita: e.registroVisita,
  });

  if (!resultado.feito) {
    // Palavra errada conta uma tentativa (5 por dia por cliente). A janela é longa e a chave
    // tem o dia da demo, então a contagem é por dia mesmo com o relógio simulado.
    if (resultado.motivo === "palavra_errada")
      await db().rpc("consumir_limite", { p_chave: chavePalavra(cliente.id, e.agora), p_segundos: 30 * 86400, p_max: 1000 });
    return { ok: false, motivo: resultado.motivo, erro: resultado.mensagem };
  }

  // Consentimento: versão do texto e data do aceite.
  const consentimento = avaliarConsentimento({ registro_visita: e.registroVisita, marketing: e.marketing }, e.agora);
  ou(await db().from("consents").insert({ customer_id: cliente.id, restaurant_id: restaurante.id, ...consentimento.registro }).select("id"), "gravar consentimento");

  const checkin = ou(
    await db()
      .from("checkins")
      .insert({
        customer_id: cliente.id,
        restaurant_id: restaurante.id,
        campaign_id: campanha?.id ?? null,
        invite_id: convite && convite.status === "salvo" ? convite.id : null,
        table_id: ctx.mesa?.id ?? null,
        origem: entrada.porta.tipo,
        distancia_m: entrada.porta.tipo === "botao_app" ? entrada.porta.distanciaM : null,
        criado_em: e.agora.toISOString(),
        em_horario_ocioso: resultado.emHorarioOcioso,
        device_id: cliente.device_id,
        suspeito: resultado.suspeito,
      })
      .select("id")
      .single(),
    "gravar check-in",
  ) as { id: string };

  // Selos e cartela.
  let cartelaId: string | null = null;
  if (campanha && resultado.cartela) {
    const aberta = await cartelaAberta(cliente.id, restaurante.id);
    if (aberta && !resultado.cartela.nova) cartelaId = aberta.id;
    else {
      // Cartela vencida: fecha para abrir a nova (só existe uma aberta por cliente e restaurante).
      if (aberta) ou(await db().from("stamp_cards").update({ concluida_em: e.agora.toISOString() }).eq("id", aberta.id).select("id"), "fechar cartela vencida");
      const nova = ou(
        await db()
          .from("stamp_cards")
          .insert({
            customer_id: cliente.id,
            restaurant_id: restaurante.id,
            campaign_id: campanha.id,
            selos_necessarios: campanha.selos_cartela,
            premio_item: campanha.premio_item,
            criado_em: e.agora.toISOString(),
            valida_ate: validadeCartela(e.agora).toISOString(),
          })
          .select("id")
          .single(),
        "abrir cartela",
      ) as { id: string };
      cartelaId = nova.id;
    }
    if (resultado.selos > 0)
      ou(
        await db()
          .from("stamps")
          .insert({ stamp_card_id: cartelaId, customer_id: cliente.id, restaurant_id: restaurante.id, checkin_id: checkin.id, quantidade: resultado.selos, criado_em: e.agora.toISOString() })
          .select("id"),
        "gravar selo",
      );
    if (resultado.cartela.completou)
      ou(await db().from("stamp_cards").update({ concluida_em: e.agora.toISOString() }).eq("id", cartelaId).select("id"), "concluir cartela");
  }

  // Benefícios mostrados ao atendente: cada um fica registrado.
  let beneficios = resultado.beneficios;
  if (campanha && beneficios.length) {
    const premio = resultado.cartela?.completou
      ? ((await db().from("stamp_cards").select("premio_item").eq("id", cartelaId!).single()).data?.premio_item as string)
      : campanha.premio_item;
    const item = { dois_por_um: campanha.item_2por1, cortesia: campanha.bonus_item, premio };
    const linhas = beneficios.map((tipo) => ({
      customer_id: cliente.id,
      restaurant_id: restaurante.id,
      campaign_id: campanha.id,
      checkin_id: checkin.id,
      tipo,
      menu_item_id: item[tipo],
      usado_em: e.agora.toISOString(),
    }));
    const { error } = await db().from("benefit_uses").insert(linhas);
    if (error?.code === "23505") {
      // Dois check-ins ao mesmo tempo: o banco garante um 2 por 1 por cliente por restaurante.
      beneficios = beneficios.filter((b) => b !== "dois_por_um");
      await db().from("benefit_uses").insert(linhas.filter((l) => l.tipo !== "dois_por_um"));
    } else if (error) throw new Error(`gravar benefícios: ${error.message}`);
  }
  if (resultado.usarBeneficioSalvo && convite)
    ou(await db().from("invites").update({ status: "usado" }).eq("id", convite.id).select("id"), "marcar convite usado");

  // Chegou sem convite: oferece um convite de volta para um horário tranquilo.
  let volta: Awaited<ReturnType<typeof conviteDeVolta>> | null = null;
  if (resultado.oferecerConviteDeVolta && campanha && resultado.cartela && !resultado.cartela.completou) {
    volta = await conviteDeVolta(cliente, campanha, resultado.cartela.necessarios - resultado.cartela.selosDepois, e.agora);
  }

  const decisao = {
    ...resultado,
    beneficios,
    falha: e.falha,
    porta: entrada.porta,
    contexto: {
      tinhaBeneficioSalvo: entrada.beneficioSalvo?.tipo ?? null,
      jaUsouDoisPorUm: entrada.jaUsouDoisPorUm,
      usosHoje: entrada.usosHojeNoRestaurante,
      tetoDiario: campanha?.teto_diario ?? null,
      contasNoAparelho: entrada.contasNoAparelhoHoje,
      palavra: restaurante.usa_palavra_do_dia,
      marketing: e.marketing,
    },
    conviteDeVolta: volta && { id: volta.convite?.id ?? null, verificacoes: volta.verificacoes },
  };
  ou(await db().from("checkins").update({ decisao }).eq("id", checkin.id).select("id"), "gravar decisão do check-in");
  return { ok: true, checkinId: checkin.id };
}

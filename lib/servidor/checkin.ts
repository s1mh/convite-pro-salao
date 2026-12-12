// Check-in pelo QR da mesa (6.5) com consentimento (6.7).
// A decisão é da regra avaliarCheckin. Aqui só buscamos os dados e gravamos.
import "server-only";
import { avaliarCheckin, type ResultadoCheckin } from "@/lib/regras/checkin";
import { avaliarConsentimento } from "@/lib/regras/consentimento";
import { classificarOcupacao, momentoLocal } from "@/lib/regras/horario";
import { REGRAS } from "@/lib/regras/config";
import { conferirPalavra } from "@/lib/regras/palavra";
import { verificarTokenMesa } from "@/lib/regras/qr";
import { conviteDeVolta } from "./convites";
import {
  buscarCampanha,
  buscarCliente,
  buscarMesa,
  buscarOcupacao,
  buscarRestaurante,
  contasNoAparelhoHoje,
  conviteUsavel,
  jaUsouNaCampanha,
  usosHoje,
  type Convite,
} from "./dados";
import { db, ou } from "./supabase";

export type RespostaCheckin =
  | { ok: false; erro: string }
  | {
      ok: true;
      resultado: ResultadoCheckin;
      desconto: number;
      restaurante: string;
      mesa: number;
      conviteDeVolta: Convite | null;
    };

export async function realizarCheckin(e: {
  mesaId: string;
  token: string;
  clienteId: string;
  registroVisita: boolean;
  marketing: boolean;
  palavra: string;
  agora: Date;
}): Promise<RespostaCheckin> {
  if (!verificarTokenMesa(e.mesaId, e.token, process.env.QR_SECRET ?? "")) {
    return { ok: false, erro: "Este QR não é válido. Peça ajuda ao atendente." };
  }
  const mesa = await buscarMesa(e.mesaId);
  if (!mesa) return { ok: false, erro: "Mesa não encontrada." };
  const [restaurante, cliente] = await Promise.all([buscarRestaurante(mesa.restaurant_id), buscarCliente(e.clienteId)]);
  if (!restaurante || !cliente) return { ok: false, erro: "Restaurante ou cliente não encontrado." };
  // Palavra do dia: prova que a pessoa está no salão (quem só tem a foto do QR não sabe).
  if (REGRAS.checkin.palavraDoDia && !conferirPalavra(e.palavra, restaurante.id, e.agora, process.env.QR_SECRET ?? "")) {
    return { ok: false, erro: "A palavra não confere. Peça a palavra do dia ao atendente." };
  }

  const convite = await conviteUsavel(cliente.id, restaurante.id, e.agora);
  const campanha = convite ? await buscarCampanha(convite.campaign_id) : null;
  const [jaUsou, usos, contas, ocupacao] = await Promise.all([
    campanha ? jaUsouNaCampanha(cliente.id, campanha.id) : Promise.resolve(false),
    campanha ? usosHoje(campanha.id, e.agora) : Promise.resolve(0),
    contasNoAparelhoHoje(cliente.device_id, e.agora),
    buscarOcupacao(restaurante.id),
  ]);
  contas.add(cliente.id);

  const resultado = avaliarCheckin({
    agora: e.agora,
    restauranteDaMesa: restaurante.id,
    consentiuRegistroVisita: e.registroVisita,
    convite,
    campanha,
    jaUsouNestaCampanha: jaUsou,
    usosHojeNoRestaurante: usos,
    contasNoAparelhoHoje: contas.size,
  });
  const resposta = { ok: true as const, resultado, desconto: campanha?.desconto_reais ?? 0, restaurante: restaurante.nome, mesa: mesa.numero, conviteDeVolta: null };
  if (!resultado.registrarVisita) return resposta;

  // Consentimento: versão do texto e data do aceite.
  const consentimento = avaliarConsentimento({ registro_visita: e.registroVisita, marketing: e.marketing }, e.agora);
  ou(await db().from("consents").insert({ customer_id: cliente.id, ...consentimento.registro }).select("id"), "gravar consentimento");

  // Horário ocioso pela ocupação do salão naquele dia e hora (métrica de eficiência, seção 10).
  const { dia, hora } = momentoLocal(e.agora);
  const ocup = ocupacao.find((o) => o.dia_semana === dia && o.hora === hora);
  const checkin = ou(
    await db()
      .from("checkins")
      .insert({
        customer_id: cliente.id,
        restaurant_id: restaurante.id,
        table_id: mesa.id,
        invite_id: convite?.id ?? null,
        criado_em: e.agora.toISOString(),
        em_horario_ocioso: ocup ? classificarOcupacao(ocup.ocupacao_media) === "ocioso" : false,
        device_id: cliente.device_id,
        suspeito: resultado.suspeito,
      })
      .select("id")
      .single(),
    "gravar check-in",
  ) as { id: string };

  if (resultado.aplicarDesconto && convite && campanha) {
    const uso = await db().from("redemptions").insert({
      invite_id: convite.id,
      checkin_id: checkin.id,
      campaign_id: campanha.id,
      customer_id: cliente.id,
      desconto_reais: campanha.desconto_reais,
      ticket_reais: restaurante.ticket_medio, // estimativa: o ticket real viria do PDV do restaurante
      criado_em: e.agora.toISOString(),
    });
    if (uso.error?.code === "23505") {
      // Dois check-ins ao mesmo tempo: o banco garante um uso por cliente por campanha.
      return { ...resposta, resultado: { ...resultado, aplicarDesconto: false, motivo: "ja_usou", mensagem: "Você já usou este convite. Ele vale uma vez por pessoa." } };
    }
    if (uso.error) throw new Error(`gravar uso: ${uso.error.message}`);
    ou(await db().from("invites").update({ status: "usado" }).eq("id", convite.id).select("id"), "marcar convite usado");
  }

  // Chegou sem convite: oferece um convite de volta para um horário tranquilo.
  if (resultado.motivo === "sem_convite") {
    return { ...resposta, conviteDeVolta: await conviteDeVolta(cliente, restaurante, e.agora) };
  }
  return resposta;
}

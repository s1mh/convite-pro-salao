// Opção E: mistura escolhida pelo Samuel.
// Convite da A, detalhe com os recibos da B e a escolha de dia da D, copiloto da B com o portal da A.
import { ArrowDown, Check, Clock, Heart, QrCode, Share, Sparkles } from "lucide-react";
import { ConviteA } from "./a-nativo";
import { Recibo } from "./b-comparador";
import { ArtePizzaria, BotaoVoltar, Celular, LogoRestaurante, MapaDeCalor, Navegador, Selo } from "./comum";
import { proximosDias } from "./d-horario";
import {
  centavos,
  cliente,
  convite,
  economia,
  explicacaoIa,
  pedido,
  reais,
  regrasOk,
  restaurante,
  totalDelivery,
  totalSalao,
} from "@/lib/demo/moodboard";

export function ConviteE() {
  return <ConviteA />;
}

export function DetalheE() {
  return (
    <Celular>
      <div className="relative">
        <ArtePizzaria className="h-36 w-full" tamanho={48} />
        <div className="absolute inset-x-4 top-12 flex justify-between text-tinta">
          <span className="rounded-full bg-white/90">
            <BotaoVoltar />
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90">
            <Share size={16} />
          </span>
        </div>
      </div>
      <div className="relative -mt-6 rounded-t-3xl bg-white px-4 pb-28 pt-5">
        <Selo cor="vermelho">
          <Heart size={11} fill="currentColor" /> Só no Comer Fora
        </Selo>
        <p className="mt-1.5 text-lg font-semibold">{restaurante.nome}</p>
        <p className="text-sm text-cinza">
          {cliente.distanciaKm.toLocaleString("pt-BR")} km da sua casa · {restaurante.categoria} · {restaurante.preco}
        </p>

        <div className="mt-4 rounded-2xl bg-verde-claro px-4 py-3">
          <p className="text-xs font-medium text-verde">Com o pedido de hoje, no salão você economiza</p>
          <p className="flex items-center gap-1 text-2xl font-bold text-verde">
            <ArrowDown size={20} /> {reais(economia)}
          </p>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Recibo
            titulo="Delivery hoje"
            linhas={[
              ["Subtotal", centavos(pedido.subtotal)],
              ["Entrega", centavos(pedido.taxaEntrega)],
              ["Serviço", centavos(pedido.taxaServico)],
              ["Cupom", `- ${centavos(pedido.cupom)}`, true],
            ]}
            total={totalDelivery}
          />
          <Recibo
            titulo="No salão"
            linhas={[
              ["Subtotal", centavos(pedido.subtotal)],
              ["Entrega", "—"],
              ["Serviço", "—"],
              ["Convite", `- ${centavos(convite.desconto)}`, true],
            ]}
            total={totalSalao}
            destaque
          />
        </div>

        <p className="mt-5 text-sm font-semibold">Escolha quando ir</p>
        <div className="mt-2 flex gap-1.5">
          {proximosDias.map((d) => (
            <div
              key={d.num}
              className={`flex flex-1 flex-col items-center rounded-xl py-2 text-[10px] ${
                d.num === 15 ? "bg-preto text-white" : d.vale ? "bg-verde-claro text-verde" : "bg-cinza-claro text-cinza-medio"
              }`}
            >
              <span className="text-sm font-semibold">{d.num}</span>
              {d.sigla}
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          {["18:00", "18:30", "19:00", "19:30"].map((h, i) => (
            <span key={h} className={`flex-1 rounded-full py-2 text-center text-xs font-medium ${i === 2 ? "bg-preto text-white" : "border border-cinza-linha"}`}>
              {h}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-cinza">Em verde, os dias em que o salão está tranquilo e o convite vale.</p>

        <p className="mt-5 text-sm font-semibold">Como funciona</p>
        <ul className="mt-2 space-y-2 text-[13px] text-cinza">
          <li className="flex gap-2">
            <QrCode size={16} className="shrink-0 text-tinta" /> Faça check-in pelo QR da mesa
          </li>
          <li className="flex gap-2">
            <Clock size={16} className="shrink-0 text-tinta" /> Vale terça e quarta, das {convite.horaInicio}h às {convite.horaFim}h, até {convite.validoAte}
          </li>
          <li className="flex gap-2">
            <Check size={16} className="shrink-0 text-tinta" /> Um uso por pessoa. Bebidas e gorjeta não entram na conta
          </li>
        </ul>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex gap-2 border-t border-cinza-linha bg-white p-3 pb-6">
        <span className="rounded-lg bg-cinza-claro px-4 py-3 text-center text-sm font-medium">Agora não</span>
        <span className="flex-1 rounded-lg bg-preto py-3 text-center text-sm font-medium text-white">Quero ir na terça às 19:00</span>
      </div>
    </Celular>
  );
}

export function CopilotoE() {
  const { ticketMedio, custoMedio, margemMinima, descontoMaximo } = restaurante;
  const margem = (d: number) => (ticketMedio - d - custoMedio) / ticketMedio;
  const limite = ticketMedio - custoMedio - margemMinima * ticketMedio;
  const pct = (d: number) => `${(d / descontoMaximo) * 100}%`;
  return (
    <Navegador>
      <div className="flex h-full text-sm">
        <aside className="w-44 shrink-0 border-r border-cinza-linha bg-white p-4">
          <div className="flex items-center gap-2">
            <LogoRestaurante tamanho={30} />
            <p className="text-xs font-semibold leading-tight">Forno da Vila</p>
          </div>
          <nav className="mt-6 space-y-1 text-[13px]">
            {["Início", "Salão", "Copiloto", "Materiais", "Resultados"].map((item) => (
              <p key={item} className={`rounded-lg px-3 py-2 ${item === "Copiloto" ? "bg-vermelho-claro font-semibold text-vermelho" : "text-cinza"}`}>
                {item}
              </p>
            ))}
          </nav>
        </aside>
        <main className="flex-1 overflow-hidden bg-cinza-claro p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold">Copiloto do salão</p>
              <p className="text-xs text-cinza">
                Ticket médio {reais(ticketMedio)} · custo médio {reais(custoMedio)} · margem mínima {margemMinima * 100}%
              </p>
            </div>
            <span className="flex items-center gap-1.5 rounded-lg bg-vermelho px-4 py-2 text-[13px] font-medium text-white">
              <Sparkles size={14} /> Analisar meu salão
            </span>
          </div>

          <div className="mt-3 flex gap-3 rounded-2xl bg-white p-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-roxo-claro text-roxo">
              <Sparkles size={14} />
            </span>
            <p className="text-xs leading-relaxed text-cinza">
              <b className="text-tinta">Diagnóstico. </b>
              {explicacaoIa}
            </p>
          </div>

          <div className="mt-3 rounded-2xl bg-white p-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="font-semibold">Campanha sugerida</p>
                <p className="text-xs text-cinza">
                  Terça e quarta, 18h às 20h · {convite.validadeDias} dias · até {convite.limiteDiario} convites por dia
                </p>
              </div>
              <p className="text-right">
                <span className="block text-[11px] text-cinza">Desconto por visita</span>
                <span className="text-2xl font-bold">{reais(convite.desconto)}</span>
              </p>
            </div>
            <div className="relative mt-4 h-2 rounded-full bg-verde-icone/30">
              <div className="absolute inset-y-0 right-0 rounded-r-full bg-vermelho/40" style={{ left: pct(limite) }} />
              <div className="absolute inset-y-0 left-0 rounded-l-full bg-verde-icone" style={{ width: pct(convite.desconto) }} />
              <span className="absolute -top-1.5 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-white bg-preto shadow" style={{ left: pct(convite.desconto) }} />
            </div>
            <div className="relative mt-2 h-8 text-[11px] text-cinza">
              <span className="absolute left-0">R$ 0</span>
              <span className="absolute right-0">{reais(descontoMaximo)}</span>
              <span className="absolute top-4 -translate-x-full whitespace-nowrap pr-1 text-vermelho" style={{ left: pct(limite) }}>
                acima de {reais(limite)}, sua margem fica abaixo de 30% →
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-verde-claro p-2.5">
                <p className="text-verde">Margem com {reais(convite.desconto)}</p>
                <p className="text-base font-semibold text-verde">{Math.round(margem(convite.desconto) * 100)}%</p>
              </div>
              <div className="rounded-xl bg-cinza-claro p-2.5">
                <p className="text-cinza">Custo máximo por dia</p>
                <p className="text-base font-semibold">{reais(convite.desconto * convite.limiteDiario)}</p>
              </div>
              <div className="rounded-xl bg-vermelho-claro p-2.5">
                <p className="text-vermelho">Se fosse {reais(descontoMaximo)}</p>
                <p className="text-base font-semibold text-vermelho">{Math.round(margem(descontoMaximo) * 100)}% · bloqueado</p>
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-[1.5fr_1fr] gap-3">
            <div className="rounded-2xl bg-white p-4">
              <p className="mb-2 text-xs font-semibold">Ocupação média (%), últimas 4 semanas</p>
              <MapaDeCalor compacto destaque={[{ dia: 1, horas: [18, 19] }, { dia: 2, horas: [18, 19] }]} />
            </div>
            <div className="flex flex-col rounded-2xl bg-white p-4">
              <p className="text-xs font-semibold">Regras da campanha</p>
              <ul className="mt-2 flex-1 space-y-1.5">
                {regrasOk.map((r) => (
                  <li key={r.texto} className="flex items-center gap-2 text-xs">
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-verde-icone text-white">
                      <Check size={10} strokeWidth={3} />
                    </span>
                    {r.texto}
                  </li>
                ))}
              </ul>
              <span className="mt-3 rounded-lg bg-preto py-2.5 text-center text-[13px] font-medium text-white">Aprovar campanha</span>
            </div>
          </div>
        </main>
      </div>
    </Navegador>
  );
}

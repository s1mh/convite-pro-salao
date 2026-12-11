import { ArrowDown, Check, Info, Sparkles, X } from "lucide-react";
import { BotaoVoltar, Celular, LogoRestaurante, MapaDeCalor, Navegador, TopoAcompanhamento } from "./comum";
import { centavos, cliente, convite, economia, pedido, reais, restaurante, totalDelivery, totalSalao } from "@/lib/demo/moodboard";

export function ConviteB() {
  return (
    <Celular fundo="bg-cinza-claro">
      <TopoAcompanhamento />
      <div className="px-3 pb-6">
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="bg-verde-claro px-4 py-3">
            <p className="text-xs font-medium text-verde">Na próxima vez, coma no salão</p>
            <p className="text-3xl font-bold tracking-tight text-verde">
              {reais(economia)} <span className="text-base font-semibold">a menos</span>
            </p>
          </div>
          <div className="grid grid-cols-2 divide-x divide-cinza-linha px-1 py-3">
            <div className="px-3">
              <p className="text-[11px] text-cinza">Delivery hoje</p>
              <p className="text-lg font-semibold text-cinza line-through decoration-1">{reais(totalDelivery)}</p>
            </div>
            <div className="px-3">
              <p className="text-[11px] text-cinza">No salão</p>
              <p className="text-lg font-semibold">{reais(totalSalao)}</p>
            </div>
          </div>
          <p className="px-4 text-xs text-cinza">
            Mesmo pedido, sem taxa de entrega e com {reais(convite.desconto)} de desconto. Terça ou quarta, {convite.horaInicio}h às{" "}
            {convite.horaFim}h, a {cliente.distanciaKm.toLocaleString("pt-BR")} km.
          </p>
          <div className="p-4">
            <span className="block rounded-lg bg-preto py-2.5 text-center text-sm font-medium text-white">Ver a conta</span>
          </div>
        </div>
      </div>
    </Celular>
  );
}

export function Recibo({ titulo, linhas, total, destaque }: { titulo: string; linhas: [string, string, boolean?][]; total: number; destaque?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ${destaque ? "bg-white ring-2 ring-verde-icone" : "bg-white"}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-cinza">{titulo}</p>
      <div className="mt-2 space-y-1">
        {linhas.map(([r, v, verde]) => (
          <p key={r} className="flex justify-between text-xs text-cinza">
            <span>{r}</span>
            <span className={verde ? "text-verde" : ""}>{v}</span>
          </p>
        ))}
      </div>
      <p className="mt-2 flex justify-between border-t border-dashed border-cinza-linha pt-2 font-semibold">
        <span>Total</span>
        <span>{reais(total)}</span>
      </p>
    </div>
  );
}

export function DetalheB() {
  const max = totalDelivery;
  return (
    <Celular fundo="bg-cinza-claro">
      <div className="flex items-center gap-3 px-4 pb-3 pt-14">
        <BotaoVoltar />
        <p className="flex-1 text-center text-sm font-semibold">A conta do convite</p>
        <span className="w-9" />
      </div>
      <div className="space-y-3 px-4 pb-28">
        <div className="flex items-center gap-3">
          <LogoRestaurante tamanho={36} />
          <div>
            <p className="text-sm font-semibold">{restaurante.nome}</p>
            <p className="text-xs text-cinza">{pedido.itens.map((i) => i.nome).join(" + ")}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4">
          {[
            ["Delivery", totalDelivery, "bg-cinza-medio"],
            ["Salão", totalSalao, "bg-verde-icone"],
          ].map(([r, v, cor]) => (
            <div key={r as string} className="mb-2 last:mb-0">
              <p className="flex justify-between text-xs">
                <span>{r}</span>
                <b>{reais(v as number)}</b>
              </p>
              <div className="mt-1 h-3 rounded-full bg-cinza-claro">
                <div className={`h-3 rounded-full ${cor}`} style={{ width: `${((v as number) / max) * 100}%` }} />
              </div>
            </div>
          ))}
          <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-verde">
            <ArrowDown size={16} /> {reais(economia)} de economia ({Math.round((economia / totalDelivery) * 100)}%)
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Recibo
            titulo="Delivery"
            linhas={[
              ["Subtotal", reais(pedido.subtotal)],
              ["Entrega", reais(pedido.taxaEntrega)],
              ["Serviço", reais(pedido.taxaServico)],
              ["Cupom", `- ${centavos(pedido.cupom)}`, true],
            ]}
            total={totalDelivery}
          />
          <Recibo
            titulo="Salão"
            linhas={[
              ["Subtotal", reais(pedido.subtotal)],
              ["Entrega", "—"],
              ["Serviço", "—"],
              ["Convite", `- ${centavos(convite.desconto)}`, true],
            ]}
            total={totalSalao}
            destaque
          />
        </div>

        <p className="flex gap-2 rounded-xl bg-white p-3 text-[11px] leading-relaxed text-cinza">
          <Info size={14} className="shrink-0 text-tinta" />
          Conta feita com o pedido de hoje e os preços do cardápio. Bebidas e gorjeta no salão não entram. Vale terça e quarta, das{" "}
          {convite.horaInicio}h às {convite.horaFim}h, até {convite.validoAte}.
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 border-t border-cinza-linha bg-white p-3 pb-6">
        <span className="block rounded-lg bg-preto py-3 text-center text-sm font-medium text-white">Quero economizar {reais(economia)}</span>
      </div>
    </Celular>
  );
}

export function CopilotoB() {
  const { ticketMedio, custoMedio, margemMinima, descontoMaximo } = restaurante;
  const margem = (d: number) => (ticketMedio - d - custoMedio) / ticketMedio;
  const limite = ticketMedio - custoMedio - margemMinima * ticketMedio; // maior desconto que respeita a margem
  const pct = (d: number) => `${(d / descontoMaximo) * 100}%`;
  return (
    <Navegador>
      <div className="h-full overflow-hidden bg-white p-6 text-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-cinza">Copiloto · {restaurante.nome}</p>
            <p className="text-xl font-semibold">Quanto o convite custa e quanto ele traz</p>
          </div>
          <span className="flex items-center gap-1.5 rounded-lg bg-preto px-4 py-2 text-[13px] font-medium text-white">
            <Sparkles size={14} /> Analisar meu salão
          </span>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          {[
            ["Ticket médio no salão", reais(ticketMedio)],
            ["Custo médio por pedido", reais(custoMedio)],
            ["Margem mínima que você aceita", `${margemMinima * 100}%`],
          ].map(([r, v]) => (
            <div key={r} className="rounded-xl bg-cinza-claro p-3">
              <p className="text-[11px] text-cinza">{r}</p>
              <p className="text-lg font-semibold">{v}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-cinza-linha p-5">
          <p className="flex justify-between">
            <span className="font-semibold">Desconto por visita</span>
            <span className="text-2xl font-bold">{reais(convite.desconto)}</span>
          </p>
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
          <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-verde-claro p-3">
              <p className="text-verde">Margem com {reais(convite.desconto)}</p>
              <p className="text-lg font-semibold text-verde">{Math.round(margem(convite.desconto) * 100)}%</p>
            </div>
            <div className="rounded-xl bg-cinza-claro p-3">
              <p className="text-cinza">Custo máximo por dia</p>
              <p className="text-lg font-semibold">{reais(convite.desconto * convite.limiteDiario)}</p>
            </div>
            <div className="rounded-xl bg-vermelho-claro p-3">
              <p className="text-vermelho">Se fosse {reais(descontoMaximo)}</p>
              <p className="text-lg font-semibold text-vermelho">{Math.round(margem(descontoMaximo) * 100)}% · bloqueado</p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-[1.4fr_1fr] gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold">Onde o desconto vale (ocupação %)</p>
            <MapaDeCalor tema="neutro" compacto destaque={[{ dia: 1, horas: [18, 19] }, { dia: 2, horas: [18, 19] }]} />
          </div>
          <div className="space-y-2 text-xs">
            {[
              ["Só terça e quarta, 18h às 20h (ocupação abaixo de 40%)", true],
              [`Desconto abaixo do teto de ${reais(descontoMaximo)}`, true],
              ["Margem depois do desconto acima de 30%", true],
              [`No máximo ${convite.limiteDiario} convites por dia`, true],
            ].map(([t, ok]) => (
              <p key={t as string} className="flex gap-2">
                {ok ? <Check size={14} className="shrink-0 text-verde-icone" /> : <X size={14} className="shrink-0 text-vermelho" />}
                {t}
              </p>
            ))}
            <span className="mt-3 block rounded-lg bg-preto py-2.5 text-center text-[13px] font-medium text-white">Aprovar campanha</span>
          </div>
        </div>
      </div>
    </Navegador>
  );
}

// Opção E: mistura escolhida pelo Samuel, versão 3.
// v2: menos cor e menos caixas, textos no tom do app (docs/REFERENCIAS.md).
// v3: convite igual ao da direção A, conta do salão mais clara, ícone de IA de volta no copiloto.
import { Check, ChevronDown, Heart, Pizza, Share, Sparkles } from "lucide-react";
import { ConviteA } from "./a-nativo";
import { BotaoVoltar, Celular, LogoRestaurante, MapaDeCalor, Navegador, TopoAcompanhamento } from "./comum";
import { proximosDias } from "./d-horario";
import {
  centavos,
  cliente,
  convite,
  economia,
  explicacaoIa,
  pedido,
  reais,
  restaurante,
  totalDelivery,
  totalSalao,
} from "@/lib/demo/moodboard";

// Lugar da foto do restaurante. Cor chapada, sem gradiente: no produto final entra uma foto de comida.
function Foto({ className = "", icone = 28 }: { className?: string; icone?: number }) {
  return (
    <div className={`flex items-center justify-center bg-[#e8ddd2] text-[#b59f8a] ${className}`}>
      <Pizza size={icone} strokeWidth={1.4} />
    </div>
  );
}

function SoNoComerFora() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-vermelho-claro px-2 py-0.5 text-[11px] font-semibold text-vermelho">
      <Heart size={10} fill="currentColor" /> Só no Comer Fora
    </span>
  );
}

// O convite na tela de acompanhamento é o mesmo da direção A (pedido do Samuel).
export function ConviteE() {
  return <ConviteA />;
}

export function DetalheE() {
  return (
    <Celular>
      <div className="relative">
        <Foto className="h-40 w-full" icone={44} />
        <div className="absolute inset-x-4 top-12 flex justify-between text-tinta">
          <span className="rounded-full bg-white">
            <BotaoVoltar />
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
            <Share size={16} />
          </span>
        </div>
      </div>
      <div className="relative -mt-6 rounded-t-3xl bg-white px-4 pb-28 pt-5">
        <p className="text-lg font-semibold">{restaurante.nome}</p>
        <p className="text-sm text-cinza">
          {cliente.distanciaKm.toLocaleString("pt-BR")} km · {restaurante.categoria} · {restaurante.preco}
        </p>
        <p className="mt-0.5 text-sm">
          <span className="text-verde">● Aberto agora</span> <span className="text-cinza">· 18:00-23:30</span>
        </p>

        <p className="mt-5 font-semibold">Benefício pra você</p>
        <div className="mt-2 rounded-2xl border border-cinza-linha p-3">
          <div className="flex gap-3">
            <Foto className="h-14 w-14 shrink-0 rounded-lg" icone={20} />
            <div>
              <SoNoComerFora />
              <p className="mt-1 text-sm font-semibold">{reais(convite.desconto)} de desconto no salão</p>
              <p className="text-[11px] text-cinza">Pra sua primeira visita · até {convite.validoAte}</p>
            </div>
          </div>
          <p className="mt-2 flex items-center gap-0.5 border-t border-dashed border-cinza-linha pt-2 text-[11px] text-cinza underline">
            Regras <ChevronDown size={12} />
          </p>
        </div>

        <p className="mt-5 font-semibold">Quando ir</p>
        <div className="mt-2 flex gap-1.5">
          {proximosDias.map((d) => (
            <div
              key={d.num}
              className={`flex flex-1 flex-col items-center rounded-lg py-1.5 text-[10px] ${
                d.num === 15 ? "bg-preto text-white" : d.vale ? "bg-cinza-claro text-tinta" : "text-cinza-medio line-through"
              }`}
            >
              <span className="text-sm font-semibold">{d.num}</span>
              {d.sigla}
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-1.5">
          {["18:00", "18:30", "19:00", "19:30"].map((h, i) => (
            <span key={h} className={`flex-1 rounded-full py-1.5 text-center text-xs ${i === 2 ? "bg-preto text-white" : "bg-cinza-claro"}`}>
              {h}
            </span>
          ))}
        </div>

        <p className="mt-5 font-semibold">O mesmo pedido no salão</p>
        <p className="text-[11px] text-cinza">{pedido.itens.map((i) => i.nome).join(" + ")}</p>
        <div className="mt-2 space-y-2 text-sm">
          <p className="flex justify-between text-cinza">
            <span>No delivery, hoje</span>
            <span>{centavos(totalDelivery)}</span>
          </p>
          <p className="flex justify-between font-semibold">
            <span>No salão, com o convite</span>
            <span>{centavos(totalSalao)}</span>
          </p>
          <p className="flex justify-between border-t border-cinza-linha pt-2 font-semibold text-verde">
            <span>Você economiza</span>
            <span>{centavos(economia)}</span>
          </p>
        </div>
        <p className="mt-2 text-[11px] text-cinza">
          No salão não tem taxa de entrega nem de serviço, e o convite tira {reais(convite.desconto)} da conta.
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 border-t border-cinza-linha bg-white p-3 pb-6">
        <span className="block rounded-lg bg-preto py-3 text-center text-sm font-medium text-white">Quero ir</span>
      </div>
    </Celular>
  );
}

export function CopilotoE() {
  const { ticketMedio, custoMedio, margemMinima, descontoMaximo } = restaurante;
  const margem = (d: number) => (ticketMedio - d - custoMedio) / ticketMedio;
  const limite = ticketMedio - custoMedio - margemMinima * ticketMedio;
  const pct = (d: number) => `${(d / descontoMaximo) * 100}%`;
  const linhas: [string, string][] = [
    ["Dias", "Terça e quarta"],
    ["Horário", `${convite.horaInicio}h às ${convite.horaFim}h`],
    ["Validade", `${convite.validadeDias} dias`],
    ["Convites por dia", `até ${convite.limiteDiario}`],
  ];
  const regras = [
    "Menos de 40% de ocupação",
    "Sem horário de pico",
    `Dentro do teto de ${reais(descontoMaximo)}`,
    `Margem acima de ${margemMinima * 100}%`,
    `Até ${convite.limiteDiario} convites por dia`,
  ];
  return (
    <Navegador>
      <div className="flex h-full text-sm">
        <aside className="w-44 shrink-0 border-r border-cinza-linha p-4">
          <div className="flex items-center gap-2">
            <LogoRestaurante tamanho={28} />
            <p className="text-xs font-semibold leading-tight">Forno da Vila</p>
          </div>
          <nav className="mt-6 space-y-0.5 text-[13px]">
            {["Início", "Salão", "Copiloto", "Materiais", "Resultados"].map((item) => (
              <p key={item} className={`rounded-md px-3 py-2 ${item === "Copiloto" ? "bg-cinza-claro font-semibold" : "text-cinza"}`}>
                {item}
              </p>
            ))}
          </nav>
        </aside>
        <main className="flex-1 overflow-hidden p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xl font-semibold">Copiloto</p>
              <p className="text-xs text-cinza">Encontre os horários vazios do salão e crie um convite</p>
            </div>
            <span className="flex items-center gap-1.5 rounded-lg bg-vermelho px-4 py-2 text-[13px] font-medium text-white">
              <Sparkles size={14} /> Analisar meu salão
            </span>
          </div>

          <div className="mt-5 flex gap-3 rounded-lg bg-cinza-claro p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-roxo-claro text-roxo">
              <Sparkles size={16} />
            </span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-cinza">Sugestão do copiloto</p>
              <p className="mt-1 text-[13px] leading-relaxed">{explicacaoIa}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-[1.35fr_1fr] gap-6">
            <div>
              <p className="text-[13px] font-semibold">Ocupação do salão</p>
              <p className="mb-2 text-[11px] text-cinza">Média das últimas 4 semanas, em %</p>
              <MapaDeCalor tema="cinza" compacto destaque={[{ dia: 1, horas: [18, 19] }, { dia: 2, horas: [18, 19] }]} />
              <p className="mt-2 text-[11px] text-cinza">
                <span className="mr-1 inline-block h-2 w-2 rounded-sm outline-2 outline-vermelho" /> horários da campanha
              </p>
            </div>

            <div>
              <p className="text-[13px] font-semibold">Campanha</p>
              <div className="mt-1 divide-y divide-cinza-linha text-xs">
                {linhas.map(([r, v]) => (
                  <p key={r} className="flex justify-between py-2">
                    <span className="text-cinza">{r}</span>
                    <span className="font-medium">{v}</span>
                  </p>
                ))}
                <div className="py-2">
                  <p className="flex justify-between">
                    <span className="text-cinza">Desconto por visita</span>
                    <span className="font-medium">{reais(convite.desconto)}</span>
                  </p>
                  <div className="relative mt-2.5 h-1 rounded-full bg-cinza-linha">
                    <div className="absolute inset-y-0 left-0 rounded-full bg-tinta" style={{ width: pct(convite.desconto) }} />
                    <span className="absolute -top-0.5 h-2 w-px bg-vermelho" style={{ left: pct(limite) }} />
                    <span className="absolute -top-1.5 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-white bg-tinta shadow" style={{ left: pct(convite.desconto) }} />
                  </div>
                  <p className="mt-2 text-[11px] text-cinza">
                    Margem depois do desconto: <b className="text-tinta">{Math.round(margem(convite.desconto) * 100)}%</b>. Acima de {reais(limite)} fica abaixo de {margemMinima * 100}% e a campanha é bloqueada.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-end justify-between gap-6 border-t border-cinza-linha pt-4">
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
              {regras.map((r) => (
                <li key={r} className="flex items-center gap-1.5">
                  <Check size={13} className="text-verde-icone" /> {r}
                </li>
              ))}
            </ul>
            <span className="shrink-0 rounded-lg bg-vermelho px-5 py-2.5 text-[13px] font-medium text-white">Aprovar campanha</span>
          </div>
        </main>
      </div>
    </Navegador>
  );
}

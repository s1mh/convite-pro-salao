import { Check, Footprints, Home, Sparkles, Users } from "lucide-react";
import { BotaoVoltar, Celular, LogoRestaurante, MapaDeCalor, MapaFalso, Navegador, TopoAcompanhamento } from "./comum";
import { cliente, convite, economia, explicacaoIa, ocupacao, reais, regrasOk, restaurante } from "@/lib/demo/moodboard";

// Próximos 7 dias a partir de sexta, 11/12 (data fixa da demo).
export const proximosDias = [
  { sigla: "Sáb", num: 12, vale: false },
  { sigla: "Dom", num: 13, vale: false },
  { sigla: "Seg", num: 14, vale: false },
  { sigla: "Ter", num: 15, vale: true },
  { sigla: "Qua", num: 16, vale: true },
  { sigla: "Qui", num: 17, vale: false },
  { sigla: "Sex", num: 18, vale: false },
];
const horasNoite = [17, 18, 19, 20, 21, 22];
const dentro = (h: number) => h >= convite.horaInicio && h < convite.horaFim;

export function BarrasLotacao({ dia, alto = 56 }: { dia: number; alto?: number }) {
  return (
    <div className="flex items-end gap-1.5" style={{ height: alto }}>
      {horasNoite.map((h) => {
        const v = ocupacao(dia, h);
        return (
          <div key={h} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`w-full rounded-t-md ${dentro(h) ? "bg-verde-icone" : "bg-cinza-linha"}`}
              style={{ height: Math.max(6, v * (alto - 16)) }}
            />
            <span className={`text-[10px] ${dentro(h) ? "font-semibold text-verde" : "text-cinza"}`}>{h}h</span>
          </div>
        );
      })}
    </div>
  );
}

export function ConviteD() {
  return (
    <Celular fundo="bg-cinza-claro">
      <TopoAcompanhamento />
      <div className="px-3 pb-6">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-cinza">Salão tranquilo perto de você</p>
          <p className="font-semibold">Ganhe {reais(convite.desconto)} comendo lá na terça ou quarta</p>
          <div className="mt-3 flex gap-1">
            {proximosDias.map((d) => (
              <div
                key={d.num}
                className={`flex flex-1 flex-col items-center rounded-lg py-1.5 text-[10px] ${d.vale ? "bg-verde-claro font-semibold text-verde" : "bg-cinza-claro text-cinza-medio"}`}
              >
                {d.sigla}
                <span className="text-sm">{d.num}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-xl bg-cinza-claro p-3">
            <p className="mb-1 text-[11px] text-cinza">Lotação do salão na terça</p>
            <BarrasLotacao dia={1} alto={52} />
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg">
              <MapaFalso className="h-full w-full" />
            </div>
            <p className="text-xs text-cinza">
              <b className="text-tinta">{cliente.distanciaKm.toLocaleString("pt-BR")} km</b> da sua casa · cerca de 15 min a pé
            </p>
          </div>
          <span className="mt-3 block rounded-lg bg-preto py-2.5 text-center text-sm font-medium text-white">Escolher dia</span>
        </div>
      </div>
    </Celular>
  );
}

export function DetalheD() {
  return (
    <Celular>
      <div className="relative h-56">
        <MapaFalso className="h-full w-full" />
        <svg viewBox="0 0 360 220" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <path d="M110 150 C150 150 160 100 232 70" stroke="#151515" strokeWidth="3" strokeDasharray="6 5" fill="none" />
        </svg>
        <div className="absolute left-4 top-12">
          <span className="rounded-full bg-white">
            <BotaoVoltar />
          </span>
        </div>
        <div className="absolute bottom-8 left-4 flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium shadow">
          <Home size={12} /> Sua casa
        </div>
        <div className="absolute bottom-8 right-4 flex items-center gap-1 rounded-full bg-preto px-3 py-1 text-xs font-medium text-white shadow">
          <Footprints size={12} /> {cliente.distanciaKm.toLocaleString("pt-BR")} km · 15 min
        </div>
      </div>
      <div className="relative -mt-5 rounded-t-3xl bg-white px-4 pb-28 pt-5">
        <div className="flex items-center gap-3">
          <LogoRestaurante tamanho={40} />
          <div>
            <p className="font-semibold">{restaurante.nome}</p>
            <p className="text-xs text-cinza">{restaurante.endereco}</p>
          </div>
        </div>

        <p className="mt-5 text-sm font-semibold">Quando o convite vale</p>
        <div className="sem-barra mt-2 flex gap-2 overflow-x-auto">
          {proximosDias.map((d) => (
            <div
              key={d.num}
              className={`flex w-12 shrink-0 flex-col items-center rounded-xl py-2 text-[11px] ${
                d.num === 15 ? "bg-preto text-white" : d.vale ? "bg-verde-claro text-verde" : "bg-cinza-claro text-cinza-medio"
              }`}
            >
              <span className="text-base font-semibold">{d.num}</span>
              {d.sigla}
            </div>
          ))}
        </div>

        <p className="mt-5 text-sm font-semibold">Terça, 15/12: como o salão costuma estar</p>
        <div className="mt-2 rounded-2xl bg-cinza-claro p-3">
          <BarrasLotacao dia={1} alto={88} />
          <p className="mt-2 flex items-center gap-1 text-xs text-verde">
            <Users size={12} /> Das {convite.horaInicio}h às {convite.horaFim}h tem mesa sobrando
          </p>
        </div>

        <div className="mt-4 flex gap-2">
          {["18:00", "18:30", "19:00", "19:30"].map((h, i) => (
            <span key={h} className={`flex-1 rounded-full py-2 text-center text-xs font-medium ${i === 2 ? "bg-preto text-white" : "border border-cinza-linha"}`}>
              {h}
            </span>
          ))}
        </div>
        <p className="mt-4 rounded-xl bg-verde-claro p-3 text-xs text-verde">
          {reais(convite.desconto)} de desconto no salão. Com o pedido de hoje, você economizaria {reais(economia)}.
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 border-t border-cinza-linha bg-white p-3 pb-6">
        <span className="block rounded-lg bg-preto py-3 text-center text-sm font-medium text-white">Quero ir na terça às 19:00</span>
      </div>
    </Celular>
  );
}

export function CopilotoD() {
  return (
    <Navegador>
      <div className="grid h-full grid-cols-[1fr_270px] text-sm">
        <main className="overflow-hidden p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-cinza">{restaurante.nome} · {restaurante.lugares} lugares</p>
              <p className="text-xl font-semibold">Quando seu salão fica vazio</p>
            </div>
            <span className="flex items-center gap-1.5 rounded-lg bg-preto px-4 py-2 text-[13px] font-medium text-white">
              <Sparkles size={14} /> Analisar meu salão
            </span>
          </div>
          <div className="mt-5">
            <MapaDeCalor tema="neutro" destaque={[{ dia: 1, horas: [18, 19] }, { dia: 2, horas: [18, 19] }]} />
            <p className="mt-2 flex gap-4 text-[11px] text-cinza">
              <span>
                <span className="mr-1 inline-block h-2 w-2 rounded-sm bg-verde-icone" />
                ocioso: dá pra convidar
              </span>
              <span>
                <span className="mr-1 inline-block h-2 w-2 rounded-sm bg-preto" />
                pico: nada de desconto
              </span>
              <span>
                <span className="mr-1 inline-block h-2 w-2 rounded-sm outline-2 outline-preto" />
                faixas da campanha
              </span>
            </p>
          </div>
          <div className="mt-5 flex gap-3 rounded-2xl bg-cinza-claro p-4">
            <Sparkles size={16} className="shrink-0 text-roxo" />
            <p className="text-[13px] leading-relaxed text-cinza">{explicacaoIa}</p>
          </div>
        </main>
        <aside className="flex flex-col border-l border-cinza-linha bg-white p-5">
          <p className="text-[13px] font-semibold">Quem pode receber</p>
          <div className="relative mt-2 h-36 overflow-hidden rounded-xl">
            <MapaFalso className="h-full w-full" pino={false} raio />
            <svg viewBox="0 0 360 220" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
              {Array.from({ length: 22 }, (_, i) => (
                <circle key={i} cx={180 + Math.cos(i * 2.4) * (20 + (i % 6) * 11)} cy={110 + Math.sin(i * 2.4) * (14 + (i % 5) * 12)} r="4" fill="#1f6feb" fillOpacity="0.7" />
              ))}
              <circle cx="180" cy="110" r="9" fill="#ea1d2c" stroke="#fff" strokeWidth="3" />
            </svg>
          </div>
          <p className="mt-2 text-xs text-cinza">
            <b className="text-tinta">{restaurante.clientesProximos} clientes</b> de delivery a até 3 km, com 2 pedidos ou mais em 60 dias
          </p>
          <p className="mt-5 text-[13px] font-semibold">Campanha</p>
          <div className="mt-2 space-y-1.5 text-xs">
            {[
              ["Quando", "Ter e Qua · 18h-20h"],
              ["Desconto", reais(convite.desconto)],
              ["Validade", `${convite.validadeDias} dias`],
              ["Por dia", `até ${convite.limiteDiario} convites`],
            ].map(([r, v]) => (
              <p key={r} className="flex justify-between border-b border-cinza-linha pb-1.5">
                <span className="text-cinza">{r}</span>
                <b>{v}</b>
              </p>
            ))}
          </div>
          <div className="mt-4 space-y-1 text-[11px]">
            {regrasOk.slice(0, 4).map((r) => (
              <p key={r.texto} className="flex items-center gap-1.5">
                <Check size={12} className="text-verde-icone" /> {r.texto}
              </p>
            ))}
          </div>
          <span className="mt-auto block rounded-lg bg-preto py-2.5 text-center text-[13px] font-medium text-white">Aprovar campanha</span>
        </aside>
      </div>
    </Navegador>
  );
}

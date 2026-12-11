import { ChevronDown, ChevronRight, MessageCircle, Pizza } from "lucide-react";
import type { ReactNode } from "react";
import { diasSemana, horas, ocupacao, pedido, reais, restaurante, totalDelivery } from "@/lib/demo/moodboard";

/* ---------- Molduras ---------- */

export function Celular({ children, fundo = "bg-white", escuro = false }: { children: ReactNode; fundo?: string; escuro?: boolean }) {
  return (
    <div className="shrink-0 rounded-[48px] bg-preto p-2.5 shadow-xl">
      <div className={`relative h-[740px] w-[360px] overflow-hidden rounded-[40px] ${fundo}`}>
        <div className={`absolute inset-x-0 top-0 z-20 flex h-11 items-center justify-between px-7 text-[13px] font-semibold ${escuro ? "text-white" : "text-tinta"}`}>
          <span>19:42</span>
          <span className="h-6 w-24 rounded-full bg-preto" />
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-4 rounded-sm border border-current" />
          </span>
        </div>
        <div className="sem-barra h-full overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function Navegador({ children, endereco = "parceiro.exemplo/copiloto" }: { children: ReactNode; endereco?: string }) {
  return (
    <div className="w-[820px] shrink-0 overflow-hidden rounded-xl border border-cinza-linha bg-white shadow-xl">
      <div className="flex items-center gap-2 border-b border-cinza-linha bg-cinza-claro px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-4 flex-1 rounded-md bg-white px-3 py-1 text-xs text-cinza">{endereco}</span>
      </div>
      <div className="h-[740px] overflow-hidden">{children}</div>
    </div>
  );
}

/* ---------- Arte fictícia (sem fotos reais) ---------- */

export function ArtePizzaria({ className = "", tamanho = 28 }: { className?: string; tamanho?: number }) {
  return (
    <div className={`flex items-center justify-center bg-gradient-to-br from-[#ffb36b] via-[#f0703a] to-[#c8321f] text-white ${className}`}>
      <Pizza size={tamanho} strokeWidth={1.6} />
    </div>
  );
}

export function LogoRestaurante({ tamanho = 40 }: { tamanho?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-[#2b1a12] font-bold text-[#ffb36b]"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.32 }}
    >
      FV
    </div>
  );
}

export function MapaFalso({ className = "", pino = true, raio = false }: { className?: string; pino?: boolean; raio?: boolean }) {
  return (
    <svg viewBox="0 0 360 220" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="360" height="220" fill="#eef0ee" />
      <path d="M-10 60 L370 90" stroke="#fff" strokeWidth="10" />
      <path d="M-10 160 L370 130" stroke="#fff" strokeWidth="8" />
      <path d="M90 -10 L120 230" stroke="#fff" strokeWidth="9" />
      <path d="M250 -10 L230 230" stroke="#fff" strokeWidth="7" />
      <path d="M0 200 Q120 180 200 220" stroke="#fff" strokeWidth="5" fill="none" />
      <rect x="140" y="20" width="60" height="40" rx="6" fill="#dde8d9" />
      <rect x="270" y="150" width="70" height="50" rx="6" fill="#d7e5f0" />
      {raio && <circle cx="180" cy="110" r="80" fill="#ea1d2c" fillOpacity="0.08" stroke="#ea1d2c" strokeDasharray="4 4" />}
      {pino && (
        <>
          <circle cx="110" cy="150" r="7" fill="#1f6feb" stroke="#fff" strokeWidth="3" />
          <g transform="translate(232 70)">
            <path d="M0 -22 a14 14 0 0 1 14 14 c0 10 -14 22 -14 22 s-14 -12 -14 -22 a14 14 0 0 1 14 -14z" fill="#ea1d2c" />
            <circle cx="0" cy="-8" r="5" fill="#fff" />
          </g>
        </>
      )}
    </svg>
  );
}

/* ---------- Tela de acompanhamento (igual nas quatro direções) ---------- */

export function TopoAcompanhamento() {
  return (
    <>
      <div className="relative h-[200px]">
        <MapaFalso className="h-full w-full" />
        <div className="absolute right-4 top-12 flex gap-2">
          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium shadow">Ajuda</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow">
            <MessageCircle size={14} />
          </span>
        </div>
      </div>
      <div className="relative z-10 -mt-14 space-y-3 px-3 pb-4">
        <div className="rounded-2xl bg-white p-4 shadow-md">
          <p className="font-semibold">Seu pedido está sendo preparado</p>
          <div className="mt-2.5 flex gap-1">
            <span className="h-1 flex-1 rounded-full bg-verde-icone" />
            <span className="h-1 flex-1 rounded-full bg-verde-icone/30" />
            <span className="h-1 flex-1 rounded-full bg-cinza-linha" />
            <span className="h-1 flex-1 rounded-full bg-cinza-linha" />
          </div>
          <p className="mt-2.5 flex items-center justify-between text-xs text-cinza">
            <span>
              Previsão de entrega: <b className="text-tinta">{pedido.previsao}</b>
            </span>
            <ChevronDown size={14} />
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm">
          <LogoRestaurante tamanho={34} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{restaurante.nome}</p>
            <p className="truncate text-[11px] text-cinza">
              2 itens · {reais(totalDelivery)} · Pix
            </p>
          </div>
          <ChevronRight size={16} className="text-cinza" />
        </div>
      </div>
    </>
  );
}

/* ---------- Pedaços pequenos ---------- */

export function Selo({ children, cor = "verde" }: { children: ReactNode; cor?: "verde" | "vermelho" | "roxo" | "azul" | "amarelo" }) {
  const cores = {
    verde: "bg-verde-claro text-verde",
    vermelho: "bg-vermelho-claro text-vermelho",
    roxo: "bg-roxo-claro text-roxo",
    azul: "bg-azul-claro text-azul",
    amarelo: "bg-amarelo-claro text-[#8a5a00]",
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${cores[cor]}`}>{children}</span>;
}

export function LinhaValor({ rotulo, valor, destaque, verde }: { rotulo: string; valor: string; destaque?: boolean; verde?: boolean }) {
  return (
    <div className={`flex justify-between ${destaque ? "pt-1 text-sm font-semibold" : "text-xs text-cinza"}`}>
      <span className={destaque ? "text-tinta" : ""}>{rotulo}</span>
      <span className={verde ? "text-verde" : destaque ? "text-tinta" : ""}>{valor}</span>
    </div>
  );
}

export function BotaoVoltar({ escuro = false }: { escuro?: boolean }) {
  return (
    <span className={`flex h-9 w-9 items-center justify-center rounded-full ${escuro ? "bg-white/15 text-white" : "bg-cinza-claro"}`}>
      <ChevronRight size={18} className="rotate-180" />
    </span>
  );
}

/* ---------- Mapa de calor da ocupação ---------- */

function corOcupacao(v: number, tema: "vermelho" | "neutro" | "cinza") {
  if (tema === "cinza") {
    if (v < 0.4) return "bg-white text-cinza ring-1 ring-inset ring-cinza-linha";
    if (v >= 0.75) return "bg-tinta text-white";
    if (v >= 0.55) return "bg-cinza-medio text-white";
    return "bg-cinza-linha text-tinta";
  }
  if (tema === "neutro") {
    if (v < 0.4) return "bg-verde-icone/80 text-white";
    if (v >= 0.75) return "bg-preto text-white";
    return "bg-cinza-linha text-tinta";
  }
  if (v < 0.4) return "bg-white text-vermelho ring-1 ring-inset ring-vermelho/50";
  if (v >= 0.75) return "bg-vermelho text-white";
  if (v >= 0.55) return "bg-vermelho/60 text-white";
  return "bg-vermelho/25 text-tinta";
}

export function MapaDeCalor({ tema = "vermelho", compacto = false, destaque }: { tema?: "vermelho" | "neutro" | "cinza"; compacto?: boolean; destaque?: { dia: number; horas: number[] }[] }) {
  const alvo = (d: number, h: number) => destaque?.some((x) => x.dia === d && x.horas.includes(h));
  return (
    <div className="grid w-full gap-[3px]" style={{ gridTemplateColumns: `30px repeat(${horas.length}, minmax(0, 1fr))` }}>
      <span />
      {horas.map((h) => (
        <span key={h} className="text-center text-[10px] text-cinza">
          {!compacto || h % 2 === 0 ? `${h}h` : ""}
        </span>
      ))}
      {diasSemana.map((dia, d) => (
        <div key={dia} className="contents">
          <span className="self-center text-[11px] font-medium text-cinza">{dia}</span>
          {horas.map((h) => {
            const v = ocupacao(d, h);
            return (
              <span
                key={h}
                className={`flex items-center justify-center rounded ${compacto ? "h-5" : "h-8"} text-[9px] font-medium ${corOcupacao(v, tema)} ${alvo(d, h) ? "outline-2 outline-offset-1 outline-vermelho" : ""}`}
              >
                {Math.round(v * 100)}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ---------- Bloco de nota do moodboard ---------- */

export function Nota({ fortes, riscos }: { fortes: string; riscos: string }) {
  return (
    <div className="grid gap-4 rounded-2xl bg-cinza-claro p-5 text-sm md:grid-cols-2">
      <p>
        <b className="text-verde">Pontos fortes. </b>
        {fortes}
      </p>
      <p>
        <b className="text-vermelho">Riscos. </b>
        {riscos}
      </p>
    </div>
  );
}

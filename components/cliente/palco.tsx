// Regra de ouro (seção 9): o app de um lado, os bastidores do outro.
// Dentro do celular, só o que o app real mostraria. Ao lado, o que o sistema decidiu e por quê,
// o roteiro guiado, os cenários, o relógio, os atalhos e as falhas da demo.
import { ArrowLeft, Clock, FlaskConical, MapPin, Monitor, QrCode, RotateCcw, Store } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import type { ReactNode } from "react";
import { definirRelogio, escanearQr, escolherCenario, irAoSalao, ligarFalha, recomecarDemo } from "@/app/app/acoes";
import { alternarIaForaDoAr } from "@/app/restaurante/acoes";
import { CENARIOS, COOKIE_FALHA, COOKIE_IA_FORA, FALHAS, LISTA_CENARIOS, lerFalha, type Etapa, type Falha } from "@/lib/demo/cenarios";
import { passoDoRoteiro } from "@/lib/demo/roteiros";
import { dataCurta, horaMinuto, siglaDia } from "@/lib/formato";
import { momentoLocal } from "@/lib/regras/horario";
import { palavraDoDia } from "@/lib/regras/palavra";
import { RESTAURANTE_DEMO } from "@/lib/servidor/dados";
import { HORAS_ABERTO_DEMO } from "@/lib/servidor/demo";
import { agora, relogioSimulado } from "@/lib/servidor/relogio";
import { cenarioAtual } from "@/lib/servidor/visitante";
import { OrigemDaOferta } from "@/components/demo/ponte-campanha";
import type { CampanhaCompleta } from "@/lib/servidor/dados";
import { BotaoAtalho, FolhaBastidores, Roteiro } from "./bastidores-cliente";

export type Tom = "regra" | "ia" | "dado" | "falha";
export type Decisao = { etiqueta: string; tom?: Tom; texto: ReactNode };

const COR: Record<Tom, string> = {
  regra: "bg-sky-100 text-sky-800",
  ia: "bg-violet-100 text-violet-800",
  dado: "bg-zinc-200 text-zinc-700",
  falha: "bg-rose-100 text-rose-800",
};

export function Verificacoes({ itens }: { itens: { ok: boolean; detalhe: string }[] }) {
  return (
    <ul className="mt-1 space-y-0.5">
      {itens.map((v, i) => (
        <li key={i} className="flex gap-1.5">
          <span className={v.ok ? "text-emerald-600" : "text-rose-600"}>{v.ok ? "✓" : "✗"}</span>
          <span className={v.ok ? "" : "font-semibold text-rose-700"}>{v.detalhe}</span>
        </li>
      ))}
    </ul>
  );
}

export async function Palco({
  etapa,
  tela,
  decisoes,
  escuro = false,
  campanha = null,
  children,
}: {
  etapa: Etapa;
  tela: { numero: string; nome: string };
  decisoes: Decisao[];
  escuro?: boolean;
  campanha?: CampanhaCompleta | null; // a campanha por trás da oferta na tela, para a ponte com o restaurante
  children: ReactNode;
}) {
  const [momento, simulado, cenario, loja] = await Promise.all([agora(), relogioSimulado(), cenarioAtual(), cookies()]);
  const falha = lerFalha(loja.get(COOKIE_FALHA)?.value);
  const iaFora = loja.get(COOKIE_IA_FORA)?.value === "1";

  const painel = (
    <Bastidores etapa={etapa} tela={tela} decisoes={decisoes} campanha={campanha} cenario={cenario} momento={momento} simulado={!!simulado} falha={falha} iaFora={iaFora} />
  );

  return (
    <div className="flex min-h-full justify-center gap-8 bg-[#ececec] sm:px-6 sm:py-8">
      <div className="w-full sm:w-auto">
        <div className="sm:rounded-[48px] sm:bg-preto sm:p-2.5 sm:shadow-xl">
          <div className="relative h-[calc(100dvh-2.5rem)] w-full overflow-hidden bg-white sm:h-[760px] sm:w-[375px] sm:rounded-[40px]">
            <div
              className={`pointer-events-none absolute inset-x-0 top-0 z-30 hidden h-11 items-center justify-between px-7 text-[13px] font-semibold sm:flex ${
                escuro ? "text-white" : "text-tinta"
              }`}
            >
              <span>{horaMinuto(momento)}</span>
              <span className="h-6 w-24 rounded-full bg-preto" />
              <span className="h-2.5 w-4 rounded-sm border border-current" />
            </div>
            <div id="tela" className="sem-barra h-full overflow-y-auto">
              {children}
            </div>
          </div>
        </div>
      </div>
      <aside className="hidden w-[380px] shrink-0 self-start lg:sticky lg:top-4 lg:block">{painel}</aside>
      <FolhaBastidores>{painel}</FolhaBastidores>
    </div>
  );
}

function Bastidores({
  etapa,
  tela,
  decisoes,
  campanha,
  cenario,
  momento,
  simulado,
  falha,
  iaFora,
}: {
  etapa: Etapa;
  tela: { numero: string; nome: string };
  decisoes: Decisao[];
  campanha: CampanhaCompleta | null;
  cenario: keyof typeof CENARIOS;
  momento: Date;
  simulado: boolean;
  falha: Falha | null;
  iaFora: boolean;
}) {
  const { indice, total, passo } = passoDoRoteiro(cenario, etapa);
  const segredo = process.env.QR_SECRET ?? "";
  const palavra = segredo ? palavraDoDia(RESTAURANTE_DEMO, momento, segredo) : null;
  const atual = momentoLocal(momento);

  return (
    <div className="space-y-3 font-sans text-[13px] text-zinc-800">
      <div className="flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 font-semibold text-zinc-900 shadow-sm hover:bg-zinc-50">
          <ArrowLeft size={14} /> Início do case
        </Link>
        <Link href="/restaurante" className="flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 font-semibold text-zinc-900 shadow-sm hover:bg-zinc-50">
          <Monitor size={14} /> Lado do restaurante
        </Link>
      </div>
      {passo && <Roteiro numero={indice + 1} total={total} faca={passo.faca} repare={passo.repare} />}

      <div className="rounded-xl bg-white p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Bastidores · cenário {CENARIOS[cenario].numero}: {CENARIOS[cenario].nome}
        </p>
        <p className="mt-1 text-base font-semibold">
          Tela {tela.numero} · {tela.nome}
        </p>
        {decisoes.length > 0 && (
          <ul className="mt-3 space-y-3 border-t border-zinc-100 pt-3">
            {decisoes.map((l, i) => (
              <li key={i} className="leading-snug">
                <span className={`mb-1 inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold ${COR[l.tom ?? "dado"]}`}>{l.etiqueta}</span>
                <div>{l.texto}</div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {campanha && <OrigemDaOferta campanha={campanha} />}

      <div className="rounded-xl bg-white p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Cenários</p>
        <form action={escolherCenario} className="mt-2 grid gap-1">
          {LISTA_CENARIOS.map((c) => (
            <button
              key={c.id}
              name="cenario"
              value={c.id}
              className={`rounded-lg px-3 py-1.5 text-left ${c.id === cenario ? "bg-zinc-900 text-white" : "hover:bg-zinc-100"}`}
            >
              <b>
                {c.numero}. {c.nome}
              </b>{" "}
              <span className={c.id === cenario ? "text-zinc-300" : "text-zinc-500"}>· {c.cliente}</span>
            </button>
          ))}
        </form>
        <p className="mt-2 text-[11px] text-zinc-500">{CENARIOS[cenario].prova}. Cada visitante tem a sua própria cópia do cliente.</p>
      </div>

      <div className="rounded-xl bg-white p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Atalhos da demo</p>
        <FormRelogio atual={atual} simulado={simulado} />
        {palavra && (
          <p className="mt-2 rounded-lg bg-zinc-50 px-3 py-2">
            Palavra do dia na Nonna Rosa ({siglaDia(atual.dia)} {dataCurta(momento)}): <b>{palavra}</b>
            <span className="block text-[11px] text-zinc-500">O atendente fala, o cliente digita. Muda todo dia e é diferente por restaurante.</span>
          </p>
        )}
        <div className="mt-2 grid gap-1.5">
          <form action={irAoSalao}>
            <BotaoAtalho>
              <Clock size={14} className="text-zinc-500" /> Ir ao salão no horário tranquilo (terça 19h41)
            </BotaoAtalho>
          </form>
          <form action={escanearQr}>
            <BotaoAtalho>
              <QrCode size={14} className="text-zinc-500" /> Escanear o QR do salão (sem mudar o relógio)
            </BotaoAtalho>
          </form>
          <Link href={`/app/comer-fora/${RESTAURANTE_DEMO}`} className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 hover:bg-zinc-50">
            <Store size={14} className="text-zinc-500" /> Página da Nonna Rosa no Comer Fora
          </Link>
          <Link href="/app" className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 hover:bg-zinc-50">
            <MapPin size={14} className="text-zinc-500" /> Início do app (fazer outro pedido)
          </Link>
          <form action={recomecarDemo}>
            <BotaoAtalho>
              <RotateCcw size={14} className="text-zinc-500" /> Recomeçar minha demo
            </BotaoAtalho>
          </form>
        </div>
      </div>

      <div className="rounded-xl bg-white p-4">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          <FlaskConical size={13} /> Testar uma falha no check-in
        </p>
        <form action={ligarFalha} className="mt-2 grid gap-1.5">
          {(Object.keys(FALHAS) as Falha[]).map((f) => (
            <BotaoAtalho key={f} name="falha" value={falha === f ? "" : f} className={falha === f ? "border-rose-300 bg-rose-50" : ""}>
              {FALHAS[f]} {falha === f && <span className="text-rose-700">· ligada</span>}
            </BotaoAtalho>
          ))}
        </form>
        {falha && (
          <form action={ligarFalha} className="mt-2">
            <button className="text-[11px] text-zinc-500 underline">Desligar a falha</button>
          </form>
        )}
        <p className="mt-2 text-[11px] text-zinc-500">A falha vale para a próxima tentativa de check-in e depois se desliga sozinha.</p>
        <form action={alternarIaForaDoAr} className="mt-3 border-t border-zinc-100 pt-3">
          <BotaoAtalho className={iaFora ? "border-rose-300 bg-rose-50" : ""}>
            Simular IA fora do ar {iaFora && <span className="text-rose-700">· ligada</span>}
          </BotaoAtalho>
        </form>
        <p className="mt-2 text-[11px] text-zinc-500">Faça um pedido novo: o convite sai com o texto padrão do código. Vale até desligar.</p>
      </div>
    </div>
  );
}

function FormRelogio({ atual, simulado }: { atual: ReturnType<typeof momentoLocal>; simulado: boolean }) {
  const real = new Date();
  const dias = Array.from({ length: 9 }, (_, i) => momentoLocal(new Date(real.getTime() + i * 86400000)));
  if (!dias.some((d) => d.data === atual.data)) dias.unshift(atual);
  return (
    <form action={definirRelogio} className="mt-2 flex flex-wrap items-center gap-1.5">
      <span className={simulado ? "font-semibold" : "text-zinc-500"}>Relógio{simulado ? " (simulado)" : ""}:</span>
      <select name="data" defaultValue={atual.data} className="rounded border border-zinc-200 bg-white px-1 py-0.5" aria-label="Dia">
        {dias.map((d) => (
          <option key={d.data} value={d.data}>
            {siglaDia(d.dia)} {dataCurta(`${d.data}T12:00:00-03:00`)}
          </option>
        ))}
      </select>
      <select name="hora" defaultValue={atual.hora} className="rounded border border-zinc-200 bg-white px-1 py-0.5" aria-label="Hora">
        {HORAS_ABERTO_DEMO.map((h) => (
          <option key={h} value={h}>
            {String(h).padStart(2, "0")}:00
          </option>
        ))}
      </select>
      <button className="rounded bg-zinc-900 px-2 py-0.5 font-medium text-white">Mudar</button>
      {simulado && (
        <button name="real" value="1" className="text-zinc-500 underline">
          Hora real
        </button>
      )}
    </form>
  );
}

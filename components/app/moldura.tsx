// Moldura das telas do cliente: celular no computador, tela cheia no celular de verdade.
// Em cima, a barra da demo (relógio e atalhos), fora do "app".
import { io } from "next/cache";
import Link from "next/link";
import type { ReactNode } from "react";
import { definirRelogio } from "@/app/acoes";
import { BotaoRecomecar } from "@/components/demo/botao-recomecar";
import { horaMinuto, siglaDia, dataCurta } from "@/lib/formato";
import { momentoLocal } from "@/lib/regras/horario";
import { caminhoCheckin } from "@/lib/regras/qr";
import { HORAS_ABERTO_DEMO, MESA_DEMO } from "@/lib/servidor/demo";
import { agora, relogioSimulado } from "@/lib/servidor/relogio";

export async function Palco({ children, fundo = "bg-white" }: { children: ReactNode; fundo?: string }) {
  const [momento, simulado] = await Promise.all([agora(), relogioSimulado()]);
  await io(); // a barra da demo usa a data real para montar o relógio
  return (
    <div className="flex min-h-full flex-col items-center gap-4 bg-[#f7f7f7] sm:py-6">
      <BarraDemo momento={momento} simulado={!!simulado} />
      <div className="w-full sm:w-auto sm:rounded-[48px] sm:bg-preto sm:p-2.5 sm:shadow-xl">
        <div className={`relative h-[calc(100dvh-9rem)] w-full overflow-hidden sm:h-[740px] sm:w-[360px] sm:rounded-[40px] ${fundo}`}>
          <div className="absolute inset-x-0 top-0 z-30 hidden h-11 items-center justify-between px-7 text-[13px] font-semibold text-tinta sm:flex">
            <span>{horaMinuto(momento)}</span>
            <span className="h-6 w-24 rounded-full bg-preto" />
            <span className="h-2.5 w-4 rounded-sm border border-current" />
          </div>
          <div className="sem-barra h-full overflow-y-auto">{children}</div>
        </div>
      </div>
    </div>
  );
}

function BarraDemo({ momento, simulado }: { momento: Date; simulado: boolean }) {
  const segredo = process.env.QR_SECRET;
  return (
    <div className="flex w-full max-w-[760px] flex-wrap items-center justify-center gap-x-4 gap-y-2 px-3 pt-3 text-xs text-cinza sm:pt-0">
      <span className="rounded bg-tinta px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">Demo</span>
      <nav className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <Link href="/" className="font-medium text-tinta underline-offset-2 hover:underline">
          Início
        </Link>
        <Link href="/cliente" className="underline-offset-2 hover:underline">
          Pedir de novo
        </Link>
        <Link href="/cliente/convites" className="underline-offset-2 hover:underline">
          Meus convites
        </Link>
        {segredo && (
          <Link href={caminhoCheckin(MESA_DEMO, segredo)} className="underline-offset-2 hover:underline">
            QR da mesa 7
          </Link>
        )}
        <Link href="/demo" className="underline-offset-2 hover:underline">
          Modo demo
        </Link>
        <BotaoRecomecar />
      </nav>
      <FormRelogio momento={momento} simulado={simulado} />
    </div>
  );
}

// Relógio da demo: escolhe dia e hora simulados (por exemplo, terça 19h) para testar o check-in.
export function FormRelogio({ momento, simulado }: { momento: Date; simulado: boolean }) {
  const real = new Date();
  // Próximos 7 dias a partir de hoje (data real), para escolher no relógio.
  const dias = Array.from({ length: 8 }, (_, i) => momentoLocal(new Date(real.getTime() + i * 86400000)));
  const atual = momentoLocal(momento);
  return (
    <form action={definirRelogio} className="flex items-center gap-1.5">
      <span className={simulado ? "font-semibold text-tinta" : ""}>Relógio:</span>
      <select name="data" defaultValue={atual.data} className="rounded border border-cinza-linha bg-white px-1 py-0.5 text-tinta" aria-label="Dia">
        {dias.map((d) => (
          <option key={d.data} value={d.data}>
            {siglaDia(d.dia)} {dataCurta(`${d.data}T12:00:00-03:00`)}
          </option>
        ))}
      </select>
      <select name="hora" defaultValue={atual.hora} className="rounded border border-cinza-linha bg-white px-1 py-0.5 text-tinta" aria-label="Hora">
        {HORAS_ABERTO_DEMO.map((h) => (
          <option key={h} value={h}>
            {String(h).padStart(2, "0")}:00
          </option>
        ))}
      </select>
      <button className="rounded bg-tinta px-2 py-0.5 font-medium text-white">Mudar</button>
      {simulado && (
        <button name="real" value="1" className="underline-offset-2 hover:underline">
          Hora real
        </button>
      )}
    </form>
  );
}

// Mapa de calor da ocupação do salão (dias da semana x horas), no estilo aprovado na direção E.
// Branco = ocioso (abaixo de 40%), preto = pico (75% ou mais). Contorno vermelho = horários da campanha.
import { classificarOcupacao } from "@/lib/regras/horario";
import type { Ocupacao } from "@/lib/regras/tipos";
import { siglaDia } from "@/lib/formato";

export const ORDEM_DIAS = [1, 2, 3, 4, 5, 6, 0]; // segunda primeiro, como o restaurante pensa a semana

function cor(v: number) {
  const c = classificarOcupacao(v);
  if (c === "ocioso") return "bg-white text-cinza ring-1 ring-inset ring-cinza-linha";
  if (c === "pico") return "bg-tinta text-white";
  if (v >= 0.55) return "bg-cinza-medio text-white";
  return "bg-cinza-linha text-tinta";
}

export function MapaCalor({
  ocupacoes,
  destaque,
  compacto = false,
}: {
  ocupacoes: Ocupacao[];
  destaque?: { dias: number[]; hora_inicio: number; hora_fim: number } | null;
  compacto?: boolean;
}) {
  const horas = [...new Set(ocupacoes.map((o) => o.hora))].sort((a, b) => a - b);
  const valor = (d: number, h: number) => ocupacoes.find((o) => o.dia_semana === d && o.hora === h)?.ocupacao_media;
  const alvo = (d: number, h: number) => !!destaque && destaque.dias.includes(d) && h >= destaque.hora_inicio && h < destaque.hora_fim;
  return (
    <div>
      <div className="grid w-full gap-[3px]" style={{ gridTemplateColumns: `34px repeat(${horas.length}, minmax(0, 1fr))` }}>
        <span />
        {horas.map((h) => (
          <span key={h} className="text-center text-[10px] text-cinza">
            {!compacto || h % 2 === 0 ? `${h}h` : ""}
          </span>
        ))}
        {ORDEM_DIAS.map((d) => (
          <div key={d} className="contents">
            <span className="self-center text-[11px] font-medium text-cinza">{siglaDia(d)}</span>
            {horas.map((h) => {
              const v = valor(d, h);
              return (
                <span
                  key={h}
                  title={v === undefined ? "" : `${siglaDia(d)} ${h}h: ${Math.round(v * 100)}%`}
                  className={`flex items-center justify-center rounded ${compacto ? "h-6" : "h-8"} text-[10px] font-medium ${v === undefined ? "bg-cinza-claro" : cor(v)} ${alvo(d, h) ? "outline-2 outline-offset-1 outline-vermelho" : ""}`}
                >
                  {v === undefined ? "" : Math.round(v * 100)}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-cinza">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-white ring-1 ring-inset ring-cinza-linha" /> Ocioso (menos de 40%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-cinza-linha" /> Normal
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-tinta" /> Pico (75% ou mais)
        </span>
        {destaque && (
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm outline-2 outline-vermelho" /> Horários da campanha
          </span>
        )}
      </div>
    </div>
  );
}

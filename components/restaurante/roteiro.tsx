"use client";
// Roteiro guiado do lado do restaurante: o passo sai da página aberta.
import { usePathname } from "next/navigation";
import { Roteiro } from "@/components/cliente/bastidores-cliente";
import { ROTEIRO_RESTAURANTE } from "@/lib/demo/roteiros";

export function RoteiroRestaurante() {
  const caminho = usePathname();
  const i = ROTEIRO_RESTAURANTE.findIndex((p) => p.caminho === caminho);
  if (i < 0) return null;
  const p = ROTEIRO_RESTAURANTE[i];
  return <Roteiro numero={i + 1} total={ROTEIRO_RESTAURANTE.length} faca={p.faca} repare={p.repare} />;
}

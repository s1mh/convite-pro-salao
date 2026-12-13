// Bastidores do lado do restaurante: o que o sistema decidiu e os botões de falha.
// Fica fora da "tela do computador", como no lado do cliente (regra de ouro).
import { Bot, FlaskConical } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { CampanhaNoCelular } from "@/components/demo/ponte-campanha";
import { Suspense, type ReactNode } from "react";
import { alternarIaForaDoAr } from "@/app/restaurante/acoes";
import { COOKIE_IA_FORA } from "@/lib/demo/cenarios";
import { campanhaAtiva, RESTAURANTE_DEMO } from "@/lib/servidor/dados";
import { idVisitante } from "@/lib/servidor/visitante";
import { PainelBastidores } from "./pecas";

export function BastidoresRestaurante({ children }: { children?: ReactNode }) {
  return (
    <PainelBastidores>
      <PonteCelular />
      {children}
      <FalhasRestaurante />
    </PainelBastidores>
  );
}

// A ponte com o celular: logo abaixo do roteiro, no topo dos bastidores.
export function PonteCelular() {
  return (
    <Suspense fallback={<div className="h-40 rounded-xl bg-white" />}>
      <Ponte />
    </Suspense>
  );
}

async function Ponte() {
  return <CampanhaNoCelular campanha={await campanhaAtiva(RESTAURANTE_DEMO, await idVisitante())} />;
}

// Botões de falha e atalhos. O copiloto (componente de cliente) recebe isto pronto.
export function FalhasRestaurante() {
  return (
    <Suspense fallback={<div className="h-40 rounded-xl bg-white" />}>
      <Falhas />
    </Suspense>
  );
}

async function Falhas() {
  const iaFora = (await cookies()).get(COOKIE_IA_FORA)?.value === "1";
  return (
    <>
      <div className="rounded-xl bg-white p-4">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          <FlaskConical size={13} /> Testar uma falha
        </p>
        <div className="mt-2 grid gap-1.5">
          <form action={alternarIaForaDoAr}>
            <button className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left hover:bg-zinc-50 ${iaFora ? "border-rose-300 bg-rose-50" : "border-zinc-200"}`}>
              <Bot size={14} className="text-zinc-500" /> Simular IA fora do ar {iaFora && <span className="text-rose-700">· ligada</span>}
            </button>
          </form>
          <Link href="/restaurante/copiloto?falha=margem" className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 hover:bg-zinc-50">
            <FlaskConical size={14} className="text-zinc-500" /> Campanha bloqueada pela trava de margem
          </Link>
        </div>
        <p className="mt-2 text-[11px] text-zinc-500">
          Com a IA fora do ar, o copiloto, os materiais e o convite do cliente usam o texto padrão do código. Vale até desligar.
        </p>
      </div>
    </>
  );
}

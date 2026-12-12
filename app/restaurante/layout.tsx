import { Suspense } from "react";
import { MenuCelular, MenuRestaurante } from "@/components/restaurante/menu";
import { RESTAURANTE_DEMO, buscarRestaurante } from "@/lib/servidor/dados";

// Lado do restaurante: tela de computador com menu lateral. Os bastidores ficam em cada página.
export default function LayoutRestaurante({ children }: LayoutProps<"/restaurante">) {
  return (
    <div className="flex min-h-[calc(100dvh-33px)] flex-col bg-[#fafafa] md:flex-row">
      <Suspense fallback={<div className="hidden w-56 md:block" />}>
        <Menus />
      </Suspense>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

async function Menus() {
  const r = await buscarRestaurante(RESTAURANTE_DEMO);
  const dados = { nome: r?.nome ?? "Restaurante", sigla: r?.logo_sigla ?? "NR", cor: r?.logo_cor ?? "#7a1f1f" };
  return (
    <>
      <MenuCelular {...dados} />
      <MenuRestaurante {...dados} />
    </>
  );
}

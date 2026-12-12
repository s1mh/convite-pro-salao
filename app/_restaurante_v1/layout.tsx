import { MenuCelular, MenuRestaurante } from "@/components/restaurante/menu";

// Lado do restaurante: tela de computador, com menu lateral. No celular, menu no topo.
export default function LayoutRestaurante({ children }: LayoutProps<"/restaurante">) {
  return (
    <div className="flex min-h-[calc(100dvh-33px)] flex-col bg-[#fafafa] md:flex-row">
      <MenuCelular />
      <MenuRestaurante />
      <main className="min-w-0 flex-1 px-4 py-5 md:px-8 md:py-7 print:p-0">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

import { MenuRestaurante } from "@/components/restaurante/menu";

// Lado do restaurante: tela de computador, com menu lateral.
export default function LayoutRestaurante({ children }: LayoutProps<"/restaurante">) {
  return (
    <div className="flex min-h-[calc(100dvh-33px)] bg-[#fafafa]">
      <MenuRestaurante />
      <main className="min-w-0 flex-1 px-8 py-7 print:p-0">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

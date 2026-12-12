"use client";
// Menu lateral do restaurante (tela de computador).
import { BarChart3, FileText, LayoutGrid, Smartphone, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoRestaurante } from "@/components/app/pecas";

const ITENS = [
  { href: "/restaurante", rotulo: "Painel", icone: LayoutGrid },
  { href: "/restaurante/copiloto", rotulo: "Copiloto", icone: Sparkles },
  { href: "/restaurante/materiais", rotulo: "Materiais", icone: FileText },
  { href: "/restaurante/resultados", rotulo: "Resultados", icone: BarChart3 },
] as const;

// No celular, o menu lateral vira uma barra no topo com as abas.
export function MenuCelular() {
  const atual = usePathname();
  return (
    <div className="sticky top-0 z-20 border-b border-cinza-linha bg-white md:hidden print:hidden">
      <div className="flex items-center gap-2 px-4 pt-3">
        <LogoRestaurante tamanho={28} />
        <p className="text-sm font-semibold">Pizzaria Forno da Vila</p>
        <Link href="/" className="ml-auto text-xs text-cinza underline">
          Início
        </Link>
        <Link href="/demo" className="text-xs text-cinza underline">
          Modo demo
        </Link>
      </div>
      <nav className="sem-barra flex gap-1 overflow-x-auto px-3 py-2 text-sm">
        {ITENS.map(({ href, rotulo, icone: Icone }) => (
          <Link key={href} href={href} className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 ${atual === href ? "bg-tinta text-white" : "text-cinza"}`}>
            <Icone size={14} /> {rotulo}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function MenuRestaurante() {
  const atual = usePathname();
  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-cinza-linha bg-white p-4 md:flex print:hidden">
      <div className="flex items-center gap-2.5">
        <LogoRestaurante tamanho={36} />
        <div className="leading-tight">
          <p className="text-sm font-semibold">Pizzaria Forno da Vila</p>
          <p className="text-xs text-cinza">Dona Márcia</p>
        </div>
      </div>
      <p className="mt-3 rounded-md bg-cinza-claro px-2 py-1 text-[11px] text-cinza">Portal do parceiro · Comer Fora</p>
      <nav className="mt-6 space-y-0.5 text-sm">
        {ITENS.map(({ href, rotulo, icone: Icone }) => {
          const ativo = atual === href;
          return (
            <Link key={href} href={href} className={`flex items-center gap-2.5 rounded-lg px-3 py-2 ${ativo ? "bg-cinza-claro font-semibold" : "text-cinza hover:bg-cinza-claro/60"}`}>
              <Icone size={16} /> {rotulo}
            </Link>
          );
        })}
      </nav>
      <Link href="/cliente" className="mt-auto flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-cinza hover:bg-cinza-claro/60">
        <Smartphone size={14} /> Ver como cliente (Lucas)
      </Link>
      <div className="flex gap-3 px-3 py-1 text-xs text-cinza">
        <Link href="/demo" className="underline">
          Modo demo
        </Link>
        <Link href="/" className="underline">
          Início
        </Link>
      </div>
    </aside>
  );
}

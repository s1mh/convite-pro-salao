"use client";
// Menu lateral do restaurante (tela de computador). No celular, vira abas no topo.
import { ArrowLeft, BarChart3, FileText, LayoutGrid, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/cliente/pecas";

const ITENS = [
  { href: "/restaurante", rotulo: "Painel", icone: LayoutGrid },
  { href: "/restaurante/copiloto", rotulo: "Copiloto", icone: Sparkles },
  { href: "/restaurante/materiais", rotulo: "Materiais", icone: FileText },
  { href: "/restaurante/resultados", rotulo: "Resultados", icone: BarChart3 },
] as const;

type Dados = { nome: string; sigla: string; cor: string };

export function MenuCelular({ nome, sigla, cor }: Dados) {
  const atual = usePathname();
  return (
    <div className="sticky top-0 z-20 border-b border-cinza-linha bg-white md:hidden print:hidden">
      <div className="flex items-center gap-2 px-4 pt-3">
        <Logo sigla={sigla} cor={cor} tamanho={28} />
        <p className="text-sm font-semibold">{nome}</p>
        <Link href="/" className="ml-auto flex items-center gap-1 rounded-lg border border-zinc-300 px-2.5 py-1 text-xs font-semibold text-tinta">
          <ArrowLeft size={12} /> Início do case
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

export function MenuRestaurante({ nome, sigla, cor }: Dados) {
  const atual = usePathname();
  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-cinza-linha bg-white p-4 md:flex print:hidden">
      <Link href="/" className="mb-4 flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-semibold text-tinta shadow-sm hover:bg-zinc-50">
        <ArrowLeft size={14} /> Início do case
      </Link>
      <div className="flex items-center gap-2.5">
        <Logo sigla={sigla} cor={cor} tamanho={36} />
        <div className="leading-tight">
          <p className="text-sm font-semibold">{nome}</p>
          <p className="text-xs text-cinza">Dona Márcia</p>
        </div>
      </div>
      <p className="mt-3 rounded-md bg-cinza-claro px-2 py-1 text-[11px] text-cinza">Portal do parceiro · Comer Fora</p>
      <nav className="mt-6 space-y-0.5 text-sm">
        {ITENS.map(({ href, rotulo, icone: Icone }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 ${atual === href ? "bg-cinza-claro font-semibold" : "text-cinza hover:bg-cinza-claro/60"}`}
          >
            <Icone size={16} /> {rotulo}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

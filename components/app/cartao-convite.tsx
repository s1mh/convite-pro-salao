"use client";
// Cartão do convite na tela de acompanhamento. "Agora não" só esconde o cartão:
// o convite continua salvo em "Meus convites".
import Link from "next/link";
import { useState } from "react";
import { Foto, SoNoComerFora } from "./pecas";

export function CartaoConvite({ id, titulo, texto }: { id: string; titulo: string; texto: string }) {
  const [escondido, setEscondido] = useState(false);
  if (escondido) return null;
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <Foto className="h-16 w-16 shrink-0 rounded-xl" tipo="mesa" largura={64} />
        <div className="min-w-0">
          <SoNoComerFora />
          <p className="mt-1.5 font-semibold leading-snug">{titulo}</p>
        </div>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-cinza">{texto}</p>
      <div className="mt-3 flex gap-2">
        <button onClick={() => setEscondido(true)} className="flex-1 rounded-lg bg-cinza-claro py-2.5 text-sm font-medium">
          Agora não
        </button>
        <Link href={`/cliente/convite/${id}`} className="flex-1 rounded-lg bg-preto py-2.5 text-center text-sm font-medium text-white">
          Ver convite
        </Link>
      </div>
    </div>
  );
}

"use client";
// Notificação "Pedido confirmado" que desce do topo e some sozinha (tela 6 para a 7).
import { useEffect, useState } from "react";

export function Notificacao({ titulo, texto }: { titulo: string; texto: string }) {
  const [visivel, setVisivel] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setVisivel(false), 3500);
    return () => clearTimeout(t);
  }, []);
  if (!visivel) return null;
  return (
    <button
      onClick={() => setVisivel(false)}
      className="absolute inset-x-3 top-3 z-40 rounded-2xl bg-white/95 p-3 text-left shadow-lg backdrop-blur sm:top-12"
    >
      <p className="text-[13px] font-semibold">{titulo}</p>
      <p className="text-xs text-cinza">{texto}</p>
    </button>
  );
}

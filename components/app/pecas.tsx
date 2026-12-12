import Image from "next/image";
// Peças visuais pequenas das telas do cliente, no estilo da direção E.
import { ArrowLeft, Heart } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

// Lugar da foto do restaurante: cor chapada, sem gradiente. Sem fotos reais.
// Fotos de banco de imagens (Unsplash, licença livre), servidas pelo próprio Unsplash.
// Nenhuma foto de restaurante real nem marca: só comida e um salão genérico.
export const FOTOS = {
  pizza: "https://images.unsplash.com/photo-1680405620826-83b0f0f61b28",
  mesa: "https://images.unsplash.com/photo-1600628421066-f6bda6a7b976",
  salao: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4",
} as const;

export function Foto({ className = "", tipo = "pizza", largura = 160 }: { className?: string; tipo?: keyof typeof FOTOS; largura?: number }) {
  return (
    <div className={`relative overflow-hidden bg-[#e8ddd2] ${className}`}>
      <Image src={`${FOTOS[tipo]}?w=${largura * 2}&q=70&auto=format&fit=crop`} alt="" fill sizes={`${largura}px`} className="object-cover" unoptimized />
    </div>
  );
}

export function LogoRestaurante({ tamanho = 40, sigla = "FV" }: { tamanho?: number; sigla?: string }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-[#2b1a12] font-bold text-[#ffb36b]"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.32 }}
    >
      {sigla}
    </div>
  );
}

export function SoNoComerFora() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-vermelho-claro px-2 py-0.5 text-[11px] font-semibold text-vermelho">
      <Heart size={10} fill="currentColor" /> Só no Comer Fora
    </span>
  );
}

export function Cabecalho({ titulo, voltar }: { titulo: string; voltar?: string }) {
  return (
    <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-cinza-linha bg-white px-4 pb-3 pt-3 sm:pt-12">
      {voltar && (
        <Link href={voltar} aria-label="Voltar" className="-ml-1 p-1">
          <ArrowLeft size={20} />
        </Link>
      )}
      <p className="flex-1 text-center font-semibold">{titulo}</p>
      {voltar && <span className="w-7" />}
    </div>
  );
}

export function Linha({ rotulo, valor, className = "" }: { rotulo: ReactNode; valor: ReactNode; className?: string }) {
  return (
    <p className={`flex justify-between gap-3 ${className}`}>
      <span>{rotulo}</span>
      <span className="shrink-0">{valor}</span>
    </p>
  );
}

export function Carregando() {
  return <div className="flex h-full items-center justify-center pt-20 text-sm text-cinza">Carregando...</div>;
}

export function MapaFalso({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 220" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="360" height="220" fill="#eef0ee" />
      <path d="M-10 60 L370 90" stroke="#fff" strokeWidth="10" />
      <path d="M-10 160 L370 130" stroke="#fff" strokeWidth="8" />
      <path d="M90 -10 L120 230" stroke="#fff" strokeWidth="9" />
      <path d="M250 -10 L230 230" stroke="#fff" strokeWidth="7" />
      <path d="M0 200 Q120 180 200 220" stroke="#fff" strokeWidth="5" fill="none" />
      <rect x="140" y="20" width="60" height="40" rx="6" fill="#dde8d9" />
      <rect x="270" y="150" width="70" height="50" rx="6" fill="#d7e5f0" />
      <circle cx="110" cy="150" r="7" fill="#1f6feb" stroke="#fff" strokeWidth="3" />
      <g transform="translate(232 70)">
        <path d="M0 -22 a14 14 0 0 1 14 14 c0 10 -14 22 -14 22 s-14 -12 -14 -22 a14 14 0 0 1 14 -14z" fill="#ea1d2c" />
        <circle cx="0" cy="-8" r="5" fill="#fff" />
      </g>
    </svg>
  );
}

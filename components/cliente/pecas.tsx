// Peças visuais das telas do cliente, no padrão do app (docs/REFERENCIAS.md).
// Dentro do celular só entra o que o app real mostraria: nada de demo, nada de "IA".
import { Check, ChevronLeft, Gift } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

// Fotos: Unsplash, licença livre. Só comida e um salão genérico, nenhum restaurante real.
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;
export const FOTOS = {
  lasanha: unsplash("1709429790175-b02bb1b19207"),
  lasanhaTravessa: unsplash("1770908811367-e1232962e81b"),
  tiramisu: unsplash("1792354912044-2db32d86cbe2"),
  pizza: unsplash("1758157835961-5db4a033390b"),
  salao: unsplash("1766832255363-c9f060ade8b0"),
};

// Aceita a URL base do Unsplash (como no banco) e pede o tamanho certo.
export function Foto({ src, className = "", largura = 360, alt = "" }: { src: string | null; className?: string; largura?: number; alt?: string }) {
  const url = src ? (src.includes("?") ? src : `${src}?w=${largura * 2}&q=70&auto=format&fit=crop`) : null;
  return (
    <div className={`relative overflow-hidden bg-[#e8ddd2] ${className}`}>
      {url && <Image src={url} alt={alt} fill sizes={`${largura}px`} className="object-cover" unoptimized />}
    </div>
  );
}

export function Logo({ sigla, cor, tamanho = 36 }: { sigla: string; cor: string; tamanho?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full border border-cinza-linha font-bold text-[#f4e3c3]"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.34, fontFamily: "Georgia, serif", background: cor }}
    >
      {sigla}
    </div>
  );
}

export function EtiquetaVerde({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-verde-claro px-2 py-0.5 text-[11px] font-semibold text-verde">
      <Check size={11} strokeWidth={3} /> {children}
    </span>
  );
}

export function Pilula({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-cinza-claro px-2 py-0.5 text-[11px] text-cinza">{children}</span>;
}

export function BotaoRedondo({ children, rotulo, href }: { children: ReactNode; rotulo: string; href?: string }) {
  const classe = "flex h-9 w-9 items-center justify-center rounded-full bg-white text-tinta shadow-sm";
  return href ? (
    <Link href={href} aria-label={rotulo} className={classe}>
      {children}
    </Link>
  ) : (
    <span aria-label={rotulo} className={classe}>
      {children}
    </span>
  );
}

// Cabeçalho do delivery: título pequeno em caixa alta, centralizado, com voltar à esquerda.
export function Cabecalho({ titulo, voltar, direita }: { titulo: string; voltar?: string; direita?: ReactNode }) {
  return (
    <div className="sticky top-0 z-20 flex items-center bg-white px-3 pb-3 pt-3 sm:pt-12">
      <span className="w-16">
        {voltar && (
          <Link href={voltar} aria-label="Voltar" className="flex h-8 w-8 items-center justify-center">
            <ChevronLeft size={22} className="text-vermelho" />
          </Link>
        )}
      </span>
      <p className="flex-1 text-center text-[13px] font-semibold uppercase tracking-wide">{titulo}</p>
      <span className="w-16 text-right text-[13px] font-semibold text-vermelho">{direita}</span>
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

// Fundo escuro desfocado do check-in (momento de celebração, como no app real).
export function FundoEscuro({ children, foto }: { children: ReactNode; foto: string | null }) {
  return (
    <div className="relative min-h-full overflow-hidden bg-[#1c1412] text-white">
      <div className="absolute inset-0 scale-110 opacity-60 blur-xl">
        <Foto src={foto} largura={200} className="h-full w-full" />
      </div>
      <div className="absolute inset-0 bg-black/45" />
      <div className="relative">{children}</div>
    </div>
  );
}

export function Fechar({ href }: { href: string }) {
  return (
    <Link href={href} className="self-end rounded-full bg-black/40 p-1.5" aria-label="Fechar">
      <span className="block h-[18px] w-[18px] text-center text-sm leading-[18px]">✕</span>
    </Link>
  );
}

// Selos numerados; o último é o prêmio. Selo preenchido = logo do restaurante, como no app.
export function Selos({ total, preenchidos, sigla, cor, tamanho = 34 }: { total: number; preenchidos: number; sigla: string; cor: string; tamanho?: number }) {
  return (
    <div className="flex flex-wrap justify-between gap-y-2">
      {Array.from({ length: total }).map((_, i) =>
        i < preenchidos ? (
          <Logo key={i} sigla={sigla} cor={cor} tamanho={tamanho} />
        ) : (
          <span
            key={i}
            className="flex items-center justify-center rounded-full border border-cinza-linha text-[11px] text-cinza"
            style={{ width: tamanho, height: tamanho }}
          >
            {i === total - 1 ? <Gift size={14} /> : i + 1}
          </span>
        ),
      )}
    </div>
  );
}

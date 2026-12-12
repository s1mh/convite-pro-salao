"use client";
// Botão de formulário que mostra "carregando" enquanto a ação roda no servidor.
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function BotaoEnviar({ children, pendente, className = "", disabled }: { children: ReactNode; pendente: string; className?: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || disabled} className={`${className} disabled:opacity-60`}>
      {pending ? pendente : children}
    </button>
  );
}

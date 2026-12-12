// Telas do cliente (celular) com o painel de bastidores ao lado.
// As páginas leem cookies (visitante, cenário, relógio), então tudo fica num Suspense.
import { Suspense } from "react";

export default function Layout({ children }: LayoutProps<"/app">) {
  return <Suspense fallback={<div className="flex h-dvh items-center justify-center bg-[#ececec] text-sm text-cinza">Carregando...</div>}>{children}</Suspense>;
}

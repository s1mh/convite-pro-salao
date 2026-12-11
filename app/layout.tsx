import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Convite pro Salão",
  description:
    "Protótipo de case para o processo seletivo GenAI. Dados fictícios. Não é um produto oficial do iFood.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <div className="flex-1">{children}</div>
        <footer className="border-t border-cinza-linha bg-cinza-claro px-4 py-2 text-center text-xs text-cinza">
          Protótipo de case para o processo seletivo GenAI. Dados fictícios. Não é um produto oficial do iFood.
        </footer>
      </body>
    </html>
  );
}

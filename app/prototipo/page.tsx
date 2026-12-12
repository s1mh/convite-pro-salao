import type { Metadata } from "next";
import { Prototipo } from "@/components/prototipo/prototipo";

export const metadata: Metadata = { title: "Protótipo v2 · Convite pro Salão" };

// Etapa 9: telas 7 a 10 estáticas, para aprovar o visual antes de ligar ao banco.
export default function PaginaPrototipo() {
  return <Prototipo />;
}

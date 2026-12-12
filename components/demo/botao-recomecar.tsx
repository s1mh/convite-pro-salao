// Botão da demo que volta o Lucas deste visitante ao começo (veja recomecarDemo).
import { RotateCcw } from "lucide-react";
import { recomecarDemo } from "@/app/acoes";
import { BotaoEnviar } from "@/components/app/botao-enviar";

export function BotaoRecomecar({ className, rotulo = "Recomeçar minha demo" }: { className?: string; rotulo?: string }) {
  return (
    <form action={recomecarDemo}>
      <BotaoEnviar className={className ?? "flex items-center gap-1 underline-offset-2 hover:underline"} pendente="Recomeçando...">
        <RotateCcw size={12} /> {rotulo}
      </BotaoEnviar>
    </form>
  );
}

// Texto padrão do convite (seção 7.3). É usado até a IA entrar (Etapa 5)
// e, depois, sempre que a IA falhar. Só usa dados já validados pelas regras.
import { faixaHoras, km, listaDias, reais } from "@/lib/formato";

export type DadosConvite = {
  primeiroNome: string;
  pedidosUltimos60Dias: number;
  distanciaKm: number;
  dias: number[];
  horaInicio: number;
  horaFim: number;
  desconto: number;
};

export function textoPadraoConvite(d: DadosConvite, origem: "pos_pedido" | "qr_mesa") {
  if (origem === "qr_mesa") {
    return {
      titulo: `${d.primeiroNome}, volta pra gente?`.slice(0, 50),
      texto: `Na ${listaDias(d.dias)}, das ${faixaHoras(d.horaInicio, d.horaFim)}, o salão está tranquilo. Volte nesse horário e ganhe ${reais(d.desconto)}.`,
    };
  }
  const frequencia = d.pedidosUltimos60Dias >= 6 ? "toda semana" : "com frequência";
  return {
    titulo: `${d.primeiroNome}, que tal conhecer o salão?`.slice(0, 50),
    texto: `Você pede daqui ${frequencia} e mora a ${km(d.distanciaKm)}. Na ${listaDias(d.dias)}, das ${faixaHoras(d.horaInicio, d.horaFim)}, o salão está tranquilo. Vá lá e ganhe ${reais(d.desconto)}.`,
  };
}

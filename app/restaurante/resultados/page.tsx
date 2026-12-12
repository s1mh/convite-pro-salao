import { BastidoresRestaurante } from "@/components/restaurante/bastidores-restaurante";
import { Cartao, ComBastidores, Titulo } from "@/components/restaurante/pecas";

// Resultados (seção 10) entram na Etapa 14: visitas a mais, delivery contra o controle e custo por visita.
export default function PaginaResultados() {
  return (
    <ComBastidores bastidores={<BastidoresRestaurante />}>
      <Titulo titulo="Resultados" subtitulo="Quem recebeu o convite contra o grupo de controle" />
      <Cartao>
        <p className="text-sm text-cinza">O painel de resultados, o simulador de 4 semanas e o resumo da semana chegam na próxima etapa.</p>
      </Cartao>
    </ComBastidores>
  );
}

// Tela 9 pela porta do botão "Check-in" da página do restaurante: o app confere o GPS.
import { TelaCheckin } from "@/components/cliente/tela-checkin";

// Tela do celular: lê cookies e o banco a cada pedido. A navegação espera a próxima tela
// pronta, como num app, em vez de piscar "Carregando...".
export const instant = false;

export default async function CheckinPeloBotao({ params }: PageProps<"/app/comer-fora/[id]/checkin">) {
  const { id } = await params;
  return <TelaCheckin restauranteId={id} porta={{ tipo: "botao_app" }} />;
}

// Tela 9 pela porta do botão "Check-in" da página do restaurante: o app confere o GPS.
import { TelaCheckin } from "@/components/cliente/tela-checkin";

export default async function CheckinPeloBotao({ params }: PageProps<"/app/comer-fora/[id]/checkin">) {
  const { id } = await params;
  return <TelaCheckin restauranteId={id} porta={{ tipo: "botao_app" }} />;
}

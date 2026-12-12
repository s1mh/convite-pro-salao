// Tela 9 pela porta do QR fixo do salão. O endereço é o que vai impresso nos displays
// (/checkin/<restaurante>?t=<assinatura>), igual em todas as mesas e no balcão.
import { Suspense } from "react";
import { TelaCheckin } from "@/components/cliente/tela-checkin";

export default function Page(props: PageProps<"/checkin/[restaurante]">) {
  return (
    <Suspense fallback={<div className="flex h-dvh items-center justify-center bg-[#ececec] text-sm text-cinza">Carregando...</div>}>
      <CheckinPeloQr {...props} />
    </Suspense>
  );
}

async function CheckinPeloQr({ params, searchParams }: PageProps<"/checkin/[restaurante]">) {
  const restauranteId = decodeURIComponent((await params).restaurante);
  const t = (await searchParams).t;
  return <TelaCheckin restauranteId={restauranteId} porta={{ tipo: "qr_mesa", token: typeof t === "string" ? t : "" }} />;
}

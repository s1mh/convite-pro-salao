// Tela 9 pela porta do QR fixo da mesa. O endereço é o que vai impresso no display
// (/checkin/<mesa>?t=<assinatura>), então ele não muda.
import { Suspense } from "react";
import { TelaCheckin } from "@/components/cliente/tela-checkin";
import { buscarMesa } from "@/lib/servidor/dados";

export default function Page(props: PageProps<"/checkin/[mesa]">) {
  return (
    <Suspense fallback={<div className="flex h-dvh items-center justify-center bg-[#ececec] text-sm text-cinza">Carregando...</div>}>
      <CheckinPeloQr {...props} />
    </Suspense>
  );
}

async function CheckinPeloQr({ params, searchParams }: PageProps<"/checkin/[mesa]">) {
  const mesaId = decodeURIComponent((await params).mesa);
  const t = (await searchParams).t;
  const mesa = await buscarMesa(mesaId);
  return <TelaCheckin restauranteId={mesa?.restaurant_id ?? ""} porta={{ tipo: "qr_mesa", mesaId, token: typeof t === "string" ? t : "" }} />;
}

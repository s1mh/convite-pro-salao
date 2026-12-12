// Check-in pelo QR da mesa. Abre pelo QR impresso (endereço com o token da mesa).
import { QrCode } from "lucide-react";
import { Suspense } from "react";
import { FormularioCheckin } from "@/components/app/formulario-checkin";
import { Palco } from "@/components/app/moldura";
import { Carregando, LogoRestaurante } from "@/components/app/pecas";
import { faixaHoras, listaDias, reais } from "@/lib/formato";
import { REGRAS } from "@/lib/regras/config";
import { TEXTOS_CONSENTIMENTO } from "@/lib/regras/consentimento";
import { palavraDoDia } from "@/lib/regras/palavra";
import { verificarTokenMesa } from "@/lib/regras/qr";
import { buscarCampanha, buscarMesa, buscarRestaurante, conviteUsavel } from "@/lib/servidor/dados";
import { clienteDemo } from "@/lib/servidor/visitante";
import { agora } from "@/lib/servidor/relogio";

export default function Page(props: PageProps<"/checkin/[mesa]">) {
  return (
    <Suspense fallback={<Carregando />}>
      <Checkin {...props} />
    </Suspense>
  );
}

async function Checkin({ params, searchParams }: PageProps<"/checkin/[mesa]">) {
  const { mesa: mesaId } = await params;
  const t = (await searchParams).t;
  const token = typeof t === "string" ? t : "";
  const valido = verificarTokenMesa(decodeURIComponent(mesaId), token, process.env.QR_SECRET ?? "");
  const mesa = valido ? await buscarMesa(decodeURIComponent(mesaId)) : null;
  const restaurante = mesa ? await buscarRestaurante(mesa.restaurant_id) : null;

  if (!mesa || !restaurante) {
    return (
      <Palco>
        <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
          <QrCode size={40} className="text-cinza" />
          <p className="font-semibold">Este QR não é válido</p>
          <p className="text-sm text-cinza">Peça ajuda ao atendente do restaurante.</p>
        </div>
      </Palco>
    );
  }

  const momento = await agora();
  const convite = await conviteUsavel(await clienteDemo(), restaurante.id, momento);
  const campanha = convite ? await buscarCampanha(convite.campaign_id) : null;

  return (
    <Palco>
      <div className="px-5 pb-10 pt-6 sm:pt-14">
        <div className="flex items-center gap-3">
          <LogoRestaurante tamanho={44} />
          <div>
            <p className="font-semibold">{restaurante.nome}</p>
            <p className="text-sm text-cinza">Mesa {mesa.numero}</p>
          </div>
        </div>
        <FormularioCheckin
          mesaId={mesa.id}
          token={token}
          textos={TEXTOS_CONSENTIMENTO}
          // No salão, o atendente fala a palavra. Na demo, mostramos para o avaliador não travar.
          palavraDemo={REGRAS.checkin.palavraDoDia ? palavraDoDia(restaurante.id, momento, process.env.QR_SECRET ?? "") : null}
          convite={
            campanha
              ? { resumo: `${reais(campanha.desconto_reais)} de desconto no salão`, quando: `${listaDias(campanha.dias)}, ${faixaHoras(campanha.hora_inicio, campanha.hora_fim)}` }
              : null
          }
        />
      </div>
    </Palco>
  );
}

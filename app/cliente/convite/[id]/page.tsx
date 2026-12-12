// Detalhe do convite: benefício, quando ir, a conta do mesmo pedido no salão e "Quero ir".
import { Check, ChevronDown, Share } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { aceitarConvite, simularIdaAoSalao } from "@/app/acoes";
import { BotaoEnviar } from "@/components/app/botao-enviar";
import { Palco } from "@/components/app/moldura";
import { Carregando, Foto, Linha, SoNoComerFora } from "@/components/app/pecas";
import { centavos, dataCurta, faixaHoras, km, listaDias, reais, siglaDia } from "@/lib/formato";
import { compararDeliverySalao } from "@/lib/regras/comparacao";
import { distanciaKm } from "@/lib/regras/distancia";
import { fimDaValidade, instanteLocal, momentoLocal } from "@/lib/regras/horario";
import { buscarCampanha, buscarCliente, buscarConvite, buscarPedido, buscarRestaurante } from "@/lib/servidor/dados";
import { clienteDemo } from "@/lib/servidor/visitante";
import { agora } from "@/lib/servidor/relogio";

export default function Page({ params }: PageProps<"/cliente/convite/[id]">) {
  return (
    <Suspense fallback={<Carregando />}>
      <Detalhe params={params} />
    </Suspense>
  );
}

async function Detalhe({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const momento = await agora();
  const convite = await buscarConvite(id);
  if (!convite || convite.customer_id !== (await clienteDemo())) notFound();
  const campanha = await buscarCampanha(convite.campaign_id);
  if (!campanha) notFound();
  const [restaurante, cliente, pedido] = await Promise.all([
    buscarRestaurante(campanha.restaurant_id),
    buscarCliente(convite.customer_id),
    convite.delivery_order_id ? buscarPedido(convite.delivery_order_id) : Promise.resolve(null),
  ]);
  if (!restaurante || !cliente) notFound();

  const distancia = distanciaKm(cliente, restaurante);
  const comparacao = pedido ? compararDeliverySalao(pedido, campanha.desconto_reais) : null;
  const vencido = new Date(convite.expira_em) <= momento;
  const fim = fimDaValidade(campanha);

  // Próximos 7 dias: marca os que têm horário do convite ainda pela frente.
  const dias = Array.from({ length: 7 }, (_, i) => {
    const m = momentoLocal(new Date(momento.getTime() + i * 86400000));
    const fimJanela = instanteLocal(m.data, campanha.hora_fim);
    const inicioJanela = instanteLocal(m.data, campanha.hora_inicio);
    const vale = campanha.dias.includes(m.dia) && fimJanela > momento && (!fim || inicioJanela < fim);
    return { ...m, vale };
  });

  return (
    <Palco>
      <div className="relative">
        <Foto className="h-40 w-full" tipo="salao" largura={400} />
        <div className="absolute inset-x-4 top-4 flex justify-between text-tinta sm:top-12">
          <Link href={convite.delivery_order_id ? `/cliente/pedido/${convite.delivery_order_id}` : "/cliente/convites"} aria-label="Voltar" className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
            ←
          </Link>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
            <Share size={16} />
          </span>
        </div>
      </div>
      <div className="relative -mt-6 rounded-t-3xl bg-white px-4 pb-32 pt-5">
        <p className="text-lg font-semibold">{restaurante.nome}</p>
        <p className="text-sm text-cinza">
          {km(distancia)} · {restaurante.categoria} · {restaurante.endereco.split(" · ")[1] ?? restaurante.endereco}
        </p>

        <p className="mt-5 font-semibold">Benefício pra você</p>
        <div className="mt-2 rounded-2xl border border-cinza-linha p-3">
          <div className="flex gap-3">
            <Foto className="h-14 w-14 shrink-0 rounded-lg" largura={56} />
            <div>
              <SoNoComerFora />
              <p className="mt-1 text-sm font-semibold">{reais(campanha.desconto_reais)} de desconto no salão</p>
              <p className="text-[11px] text-cinza">
                {listaDias(campanha.dias)}, {faixaHoras(campanha.hora_inicio, campanha.hora_fim)} · até {dataCurta(convite.expira_em)}
              </p>
            </div>
          </div>
          <details className="group mt-2 border-t border-dashed border-cinza-linha pt-2 text-[11px] text-cinza">
            <summary className="flex cursor-pointer list-none items-center gap-0.5 underline">
              Regras <ChevronDown size={12} className="transition group-open:rotate-180" />
            </summary>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>
                Vale de {listaDias(campanha.dias)}, das {faixaHoras(campanha.hora_inicio, campanha.hora_fim)}, até {dataCurta(convite.expira_em)}.
              </li>
              <li>Faça o check-in pelo QR da mesa para ativar o benefício.</li>
              <li>O desconto sai direto na conta, no salão.</li>
              <li>Vale uma vez por pessoa.</li>
            </ul>
          </details>
        </div>

        <p className="mt-5 font-semibold">Quando ir</p>
        <div className="mt-2 flex gap-1.5">
          {dias.map((d) => (
            <div
              key={d.data}
              className={`flex flex-1 flex-col items-center rounded-lg py-1.5 text-[10px] ${d.vale ? "bg-preto text-white" : "text-cinza-medio"}`}
            >
              <span className="text-sm font-semibold">{d.data.slice(8)}</span>
              {siglaDia(d.dia)}
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-cinza">Das {faixaHoras(campanha.hora_inicio, campanha.hora_fim)}, quando o salão está mais tranquilo.</p>

        {comparacao && pedido && (
          <>
            <p className="mt-5 font-semibold">O mesmo pedido no salão</p>
            <p className="text-[11px] text-cinza">{pedido.itens.map((i) => i.nome).join(" + ")}</p>
            <div className="mt-2 space-y-2 text-sm">
              <Linha rotulo="No delivery, hoje" valor={centavos(comparacao.delivery)} className="text-cinza" />
              <Linha rotulo="No salão, com o convite" valor={centavos(comparacao.salao)} className="font-semibold" />
              <Linha rotulo="Você economiza" valor={centavos(comparacao.economia)} className="border-t border-cinza-linha pt-2 font-semibold text-verde" />
            </div>
            <p className="mt-2 text-[11px] text-cinza">
              No salão não tem taxa de entrega nem de serviço, e o convite tira {reais(campanha.desconto_reais)} da conta.
            </p>
          </>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 border-t border-cinza-linha bg-white p-3 pb-6">
        {convite.status === "usado" ? (
          <p className="py-2 text-center text-sm text-cinza">Você já usou este convite. Bom apetite!</p>
        ) : vencido ? (
          <p className="py-2 text-center text-sm text-cinza">Este convite venceu em {dataCurta(convite.expira_em)}.</p>
        ) : convite.status === "aceito" ? (
          <div className="text-center">
            <p className="flex items-center justify-center gap-1.5 text-sm font-semibold text-verde">
              <Check size={16} /> Convite salvo
            </p>
            <p className="mt-0.5 text-xs text-cinza">Na hora, é só fazer o check-in pelo QR da mesa.</p>
            <form action={simularIdaAoSalao} className="mt-3">
              <input type="hidden" name="id" value={convite.id} />
              <BotaoEnviar className="w-full rounded-lg border border-dashed border-tinta py-2.5 text-xs font-medium" pendente="Indo ao salão...">
                Demo: ir ao salão no próximo horário tranquilo
              </BotaoEnviar>
            </form>
          </div>
        ) : (
          <form action={aceitarConvite}>
            <input type="hidden" name="id" value={convite.id} />
            <BotaoEnviar className="w-full rounded-lg bg-preto py-3 text-sm font-medium text-white" pendente="Salvando...">
              Quero ir
            </BotaoEnviar>
          </form>
        )}
      </div>
    </Palco>
  );
}

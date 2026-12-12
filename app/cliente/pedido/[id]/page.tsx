// Acompanhamento do pedido. O convite aparece abaixo, só se o cliente for elegível.
import { ChevronDown, ChevronRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Palco } from "@/components/app/moldura";
import { Carregando, LogoRestaurante, MapaFalso } from "@/components/app/pecas";
import { CartaoConvite } from "@/components/app/cartao-convite";
import { centavos, horaMinuto } from "@/lib/formato";
import { buscarPedido, buscarRestaurante, conviteDoPedido } from "@/lib/servidor/dados";
import { clienteDemo } from "@/lib/servidor/visitante";

export default function Page({ params }: PageProps<"/cliente/pedido/[id]">) {
  return (
    <Suspense fallback={<Carregando />}>
      <Acompanhamento params={params} />
    </Suspense>
  );
}

async function Acompanhamento({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pedido = await buscarPedido(id);
  if (!pedido || pedido.customer_id !== (await clienteDemo())) notFound();
  const [restaurante, convite] = await Promise.all([buscarRestaurante(pedido.restaurant_id), conviteDoPedido(pedido.id)]);
  if (!restaurante) notFound();

  const total = pedido.subtotal + pedido.taxa_entrega + pedido.taxa_servico - pedido.cupom;
  const criado = new Date(pedido.criado_em).getTime();
  const previsao = `${horaMinuto(new Date(criado + 40 * 60000))} - ${horaMinuto(new Date(criado + 50 * 60000))}`;
  const qtdItens = pedido.itens.reduce((t, i) => t + i.quantidade, 0);

  return (
    <Palco fundo="bg-cinza-claro">
      <div className="relative h-[200px]">
        <MapaFalso className="h-full w-full" />
        <div className="absolute right-4 top-4 flex gap-2 sm:top-12">
          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium shadow">Ajuda</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow">
            <MessageCircle size={14} />
          </span>
        </div>
      </div>
      <div className="relative z-10 -mt-14 space-y-3 px-3 pb-6">
        <div className="rounded-2xl bg-white p-4 shadow-md">
          <p className="font-semibold">Seu pedido está sendo preparado</p>
          <div className="mt-2.5 flex gap-1">
            <span className="h-1 flex-1 rounded-full bg-verde-icone" />
            <span className="h-1 flex-1 rounded-full bg-verde-icone/30" />
            <span className="h-1 flex-1 rounded-full bg-cinza-linha" />
            <span className="h-1 flex-1 rounded-full bg-cinza-linha" />
          </div>
          <p className="mt-2.5 flex items-center justify-between text-xs text-cinza">
            <span>
              Previsão de entrega: <b className="text-tinta">{previsao}</b>
            </span>
            <ChevronDown size={14} />
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm">
          <LogoRestaurante tamanho={34} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{restaurante.nome}</p>
            <p className="truncate text-[11px] text-cinza">
              {qtdItens} {qtdItens === 1 ? "item" : "itens"} · {centavos(total)} · Pix
            </p>
          </div>
          <ChevronRight size={16} className="text-cinza" />
        </div>

        {convite && <CartaoConvite id={convite.id} titulo={convite.titulo} texto={convite.texto} />}

        <div className="rounded-2xl bg-white p-4 opacity-60 shadow-sm">
          <p className="text-sm font-medium">Populares no pós-pedido</p>
          <div className="mt-3 flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="h-16 flex-1 rounded-lg bg-cinza-claro" />
            ))}
          </div>
        </div>
        <p className="pt-1 text-center text-[11px] text-cinza">
          <Link href="/cliente/convites" className="underline">
            Meus convites
          </Link>
        </p>
      </div>
    </Palco>
  );
}

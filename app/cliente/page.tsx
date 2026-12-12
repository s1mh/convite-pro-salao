// Sacola com o pedido de sempre do Lucas. "Fazer pedido" grava o pedido e leva ao acompanhamento.
import { Suspense } from "react";
import { fazerPedido } from "@/app/acoes";
import { Palco } from "@/components/app/moldura";
import { Cabecalho, Carregando, Linha, LogoRestaurante } from "@/components/app/pecas";
import { BotaoEnviar } from "@/components/app/botao-enviar";
import { centavos } from "@/lib/formato";
import { buscarRestaurante, RESTAURANTE_DEMO, ultimoPedido } from "@/lib/servidor/dados";
import { mensagemLimite } from "@/lib/servidor/limite";
import { clienteDemo } from "@/lib/servidor/visitante";

export default function Page({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  return (
    <Suspense fallback={<Carregando />}>
      <Sacola searchParams={searchParams} />
    </Suspense>
  );
}

async function Sacola({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  const { aviso } = await searchParams;
  const [pedido, restaurante] = await Promise.all([ultimoPedido(await clienteDemo(), RESTAURANTE_DEMO), buscarRestaurante(RESTAURANTE_DEMO)]);
  if (!pedido || !restaurante) {
    return (
      <Palco>
        <p className="p-6 pt-16 text-sm text-cinza">Sem dados. Rode o seed (npm run seed).</p>
      </Palco>
    );
  }
  const servico = 0.99;
  const total = pedido.subtotal + restaurante.taxa_entrega + servico - pedido.cupom;
  return (
    <Palco>
      <Cabecalho titulo="Sacola" />
      <div className="space-y-5 px-4 pb-32 pt-4">
        <div className="flex items-center gap-3">
          <LogoRestaurante tamanho={40} />
          <div>
            <p className="font-semibold">{restaurante.nome}</p>
            <p className="text-xs text-cinza">Pedir de novo · Seu pedido de sempre</p>
          </div>
        </div>

        <div>
          <p className="font-semibold">Itens adicionados</p>
          <ul className="mt-2 divide-y divide-cinza-linha text-sm">
            {pedido.itens.map((i) => (
              <li key={i.nome} className="flex justify-between py-2.5">
                <span>
                  {i.quantidade}x {i.nome}
                </span>
                <span>{centavos(i.preco * i.quantidade)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-cinza-linha p-3 text-sm">
          <span>
            <span className="block font-medium">Cupom aplicado</span>
            <span className="text-xs text-cinza">Desconto da loja</span>
          </span>
          <span className="font-medium text-verde">- {centavos(pedido.cupom)}</span>
        </div>

        <div>
          <p className="font-semibold">Resumo de valores</p>
          <div className="mt-2 space-y-1.5 text-sm text-cinza">
            <Linha rotulo="Subtotal" valor={centavos(pedido.subtotal)} />
            <Linha rotulo="Taxa de entrega" valor={centavos(restaurante.taxa_entrega)} />
            <Linha rotulo="Taxa de serviço" valor={centavos(servico)} />
            <Linha rotulo="Cupom" valor={<span className="text-verde">- {centavos(pedido.cupom)}</span>} />
            <Linha rotulo="Total" valor={centavos(total)} className="pt-1 text-base font-semibold text-tinta" />
          </div>
        </div>

        <div className="rounded-xl bg-cinza-claro p-3 text-xs text-cinza">Pagamento: Pix · Entrega em Rua fictícia, 100</div>
        {aviso === "limite" && <p className="rounded-xl bg-amarelo-claro p-3 text-xs text-[#8a6100]">{mensagemLimite("pedido")}</p>}
        {aviso === "recomecou" && (
          <p className="rounded-xl bg-verde-claro p-3 text-xs text-verde">Pronto: seu Lucas voltou ao começo, sem convites nem check-ins. Faça o pedido para ver o convite de novo.</p>
        )}
      </div>
      <form action={fazerPedido} className="absolute inset-x-0 bottom-0 border-t border-cinza-linha bg-white p-3 pb-6">
        <BotaoEnviar className="w-full rounded-lg bg-vermelho py-3 text-sm font-medium text-white" pendente="Fazendo pedido...">
          Fazer pedido · {centavos(total)}
        </BotaoEnviar>
      </form>
    </Palco>
  );
}

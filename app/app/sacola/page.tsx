// Tela 4: sacola. Itens, "Peça também", cupom, "Resumo de valores" e "Total com a entrega".
import { CircleHelp, Ticket } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Palco } from "@/components/cliente/palco";
import { Cabecalho, Foto, Linha, Logo } from "@/components/cliente/pecas";
import { centavos } from "@/lib/formato";
import { lerSacola } from "@/lib/servidor/sacola";

// Tela do celular: lê cookies e o banco a cada pedido. A navegação espera a próxima tela
// pronta, como num app, em vez de piscar "Carregando...".
export const instant = false;

export default async function Sacola({ searchParams }: PageProps<"/app/sacola">) {
  const s = await lerSacola(await searchParams);
  if (!s) notFound();
  const { restaurante, item, qtd, subtotal, taxaServico } = s;
  const total = subtotal + restaurante.taxa_entrega + taxaServico;
  const tambem = s.cardapio.filter((i) => i.preco_delivery !== null && i.id !== item.id && i.categoria !== "prato").slice(0, 4);
  const busca = `loja=${restaurante.id}&item=${item.id}&qtd=${qtd}`;

  return (
    <Palco etapa="pedido" tela={{ numero: "4", nome: "Sacola" }} decisoes={[]}>
      <div className="flex min-h-full flex-col bg-white">
        <Cabecalho titulo="Sacola" voltar={`/app/loja/${restaurante.id}/item/${item.id}`} direita="Limpar" />
        <div className="flex-1 px-4">
          <div className="flex items-center gap-3 py-2">
            <Logo sigla={restaurante.logo_sigla} cor={restaurante.logo_cor} tamanho={40} />
            <div>
              <p className="text-[15px] font-semibold">{restaurante.nome}</p>
              <Link href={`/app/loja/${restaurante.id}`} className="text-[13px] font-semibold text-vermelho">
                Adicionar mais itens
              </Link>
            </div>
          </div>
          <p className="mt-3 text-[15px] font-bold">Itens adicionados</p>
          <div className="mt-2 flex gap-3 border-b border-cinza-linha pb-3">
            <Foto src={item.foto} largura={64} className="h-14 w-14 shrink-0 rounded-lg" />
            <div className="flex-1 text-[13px]">
              <p className="font-semibold">{item.nome}</p>
              <p className="text-cinza">1. Individual (serve 1)</p>
              <p className="mt-1">{centavos(subtotal)}</p>
            </div>
            <span className="self-center rounded-lg border border-cinza-linha px-3 py-1.5 text-sm">{qtd}</span>
          </div>

          <p className="mt-5 text-[15px] font-bold">Peça também</p>
          <div className="sem-barra -mx-4 mt-2 flex gap-3 overflow-x-auto px-4">
            {tambem.map((i) => (
              <div key={i.id} className="w-[110px] shrink-0">
                <Foto src={i.foto} largura={110} className="h-[80px] rounded-lg" />
                <p className="mt-1 line-clamp-2 text-xs leading-tight">{i.nome}</p>
                <p className="text-xs font-semibold">{centavos(i.preco_delivery!)}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-3 border-y border-cinza-linha py-3 text-[13px]">
            <Ticket size={18} className="text-cinza" />
            <div className="flex-1">
              <p className="font-semibold">Cupom</p>
              <p className="text-cinza">Nenhum cupom aplicado</p>
            </div>
            <span className="font-semibold text-vermelho">Adicionar</span>
          </div>

          <p className="mt-5 text-[15px] font-bold">Resumo de valores</p>
          <div className="mt-2 space-y-1.5 text-[13px] text-cinza">
            <Linha rotulo="Subtotal" valor={centavos(subtotal)} />
            <Linha rotulo="Taxa de entrega" valor={centavos(restaurante.taxa_entrega)} />
            <Linha rotulo={<span className="flex items-center gap-1">Taxa de serviço <CircleHelp size={12} /></span>} valor={centavos(taxaServico)} />
            <Linha rotulo={<b className="text-tinta">Total</b>} valor={<b className="text-tinta">{centavos(total)}</b>} className="pt-1" />
          </div>
        </div>
        <div className="sticky bottom-0 mt-6 flex items-center justify-between border-t border-cinza-linha bg-white p-3">
          <div className="text-xs text-cinza">
            Total com a entrega
            <p className="text-[15px] text-tinta">
              <b>{centavos(total)}</b> / {qtd} {qtd > 1 ? "itens" : "item"}
            </p>
          </div>
          <Link href={`/app/pagamento?${busca}`} className="rounded-lg bg-vermelho px-8 py-3 text-sm font-semibold text-white">
            Continuar
          </Link>
        </div>
      </div>
    </Palco>
  );
}

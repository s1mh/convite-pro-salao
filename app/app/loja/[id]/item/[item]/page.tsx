// Tela 3: o item. Grupos "Obrigatório" e "Concluído", quantidade e "Adicionar".
import { Check, ChevronDown } from "lucide-react";
import { notFound } from "next/navigation";
import { Palco } from "@/components/cliente/palco";
import { BotaoRedondo, Foto } from "@/components/cliente/pecas";
import { AdicionarItem } from "@/components/cliente/quantidade";
import { centavos } from "@/lib/formato";
import { buscarItem } from "@/lib/servidor/dados";

// Tela do celular: lê cookies e o banco a cada pedido. A navegação espera a próxima tela
// pronta, como num app, em vez de piscar "Carregando...".
export const instant = false;

export default async function Item({ params }: PageProps<"/app/loja/[id]/item/[item]">) {
  const { id, item: itemId } = await params;
  const item = await buscarItem(itemId);
  if (!item || item.restaurant_id !== id || item.preco_delivery === null) notFound();

  return (
    <Palco etapa="pedido" tela={{ numero: "3", nome: "Item" }} decisoes={[{ etiqueta: "Fluxo", tom: "dado", texto: "Tudo já vem escolhido: o avaliador só toca em “Adicionar”." }]}>
      <div className="flex min-h-full flex-col bg-white">
        <div className="relative">
          <Foto src={item.foto ?? null} largura={375} className="h-[220px]" />
          <div className="absolute left-4 top-3 sm:top-12">
            <BotaoRedondo rotulo="Voltar" href={`/app/loja/${id}`}>
              <ChevronDown size={20} />
            </BotaoRedondo>
          </div>
        </div>
        <div className="flex-1 px-4 pt-4">
          <p className="text-lg font-bold leading-snug">{item.nome}</p>
          <p className="mt-1 text-[13px] leading-snug text-cinza">{item.descricao}</p>
          <p className="mt-2 text-[15px] font-semibold">{centavos(item.preco_delivery!)}</p>
        </div>
        <div className="mt-4">
          <div className="flex items-center justify-between bg-cinza-claro px-4 py-3">
            <div>
              <p className="text-[13px] font-semibold">Escolha o tamanho</p>
              <p className="text-xs text-cinza">Escolha 1 opção</p>
            </div>
            <span className="flex items-center gap-1 rounded bg-verde-claro px-2 py-0.5 text-[11px] font-semibold text-verde">
              <Check size={11} strokeWidth={3} /> Concluído
            </span>
          </div>
          <div className="flex items-center justify-between px-4 py-3 text-[13px]">
            <span>Individual (serve 1)</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full border-[6px] border-vermelho" />
          </div>
          <div className="flex items-center justify-between bg-cinza-claro px-4 py-3">
            <div>
              <p className="text-[13px] font-semibold">Talheres descartáveis?</p>
              <p className="text-xs text-cinza">Escolha até 1 opção</p>
            </div>
            <span className="rounded bg-cinza-linha px-2 py-0.5 text-[11px] font-semibold text-cinza">Opcional</span>
          </div>
          <div className="flex items-center justify-between px-4 py-3 text-[13px]">
            <span>Não, obrigado</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full border-[6px] border-vermelho" />
          </div>
        </div>
        <div className="mt-auto">
          <AdicionarItem loja={id} item={item.id} preco={item.preco_delivery!} />
        </div>
      </div>
    </Palco>
  );
}

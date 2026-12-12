// Tela 2: loja no delivery. Capa, logo redondo, nota, entrega e cardápio em lista.
import { ChevronLeft, ChevronRight, Search, Share } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Palco, type Decisao } from "@/components/cliente/palco";
import { BotaoRedondo, Foto, Logo } from "@/components/cliente/pecas";
import { centavos } from "@/lib/formato";
import { buscarCardapio, buscarRestaurante, itemFavorito, type ItemMenu } from "@/lib/servidor/dados";
import { clienteDemo } from "@/lib/servidor/visitante";

// Tela do celular: lê cookies e o banco a cada pedido. A navegação espera a próxima tela
// pronta, como num app, em vez de piscar "Carregando...".
export const instant = false;

export default async function Loja({ params }: PageProps<"/app/loja/[id]">) {
  const { id } = await params;
  const cliente = await clienteDemo();
  const [restaurante, cardapio, favorito] = await Promise.all([buscarRestaurante(id), buscarCardapio(id), itemFavorito(cliente, id)]);
  if (!restaurante) notFound();
  const delivery = cardapio.filter((i) => i.preco_delivery !== null);
  const fav = delivery.find((i) => i.id === favorito);
  const grupos = (["prato", "entrada", "sobremesa", "bebida"] as const)
    .map((c) => ({ c, itens: delivery.filter((i) => i.categoria === c) }))
    .filter((g) => g.itens.length);
  const NOMES = { prato: "Pratos", entrada: "Entradas", sobremesa: "Sobremesas", bebida: "Bebidas" };

  return (
    <Palco
      etapa="pedido"
      tela={{ numero: "2", nome: "Loja no delivery" }}
      decisoes={([
        { etiqueta: "Cardápio", tom: "dado", texto: `${delivery.length} itens no delivery. Itens só do salão (como o vinho em taça e a pizza de burrata) não aparecem aqui.` },
        fav && { etiqueta: "Pedido de sempre", tom: "dado", texto: `O item mais pedido por este cliente aqui: ${fav.nome}. Ele aparece primeiro, em “Peça de novo”.` },
      ] as (Decisao | false | null | undefined)[]).filter((d): d is Decisao => !!d)}
    >
      <div className="min-h-full bg-white pb-8">
        <div className="relative">
          <Foto src={restaurante.foto_capa} largura={375} className="h-[170px]" />
          <div className="absolute inset-x-0 top-3 flex justify-between px-4 sm:top-12">
            <BotaoRedondo rotulo="Voltar" href="/app">
              <ChevronLeft size={20} />
            </BotaoRedondo>
            <div className="flex gap-2">
              <BotaoRedondo rotulo="Buscar">
                <Search size={16} />
              </BotaoRedondo>
              <BotaoRedondo rotulo="Compartilhar">
                <Share size={16} />
              </BotaoRedondo>
            </div>
          </div>
        </div>
        <div className="relative -mt-5 rounded-t-3xl bg-white px-4 pt-1">
          <div className="-mt-8 flex justify-center">
            <Logo sigla={restaurante.logo_sigla} cor={restaurante.logo_cor} tamanho={64} />
          </div>
          <p className="mt-2 flex items-center justify-center gap-1 text-lg font-bold">
            {restaurante.nome} <ChevronRight size={16} />
          </p>
          <p className="text-center text-[13px] text-cinza">
            <span className="text-amarelo">★</span> {restaurante.nota.toLocaleString("pt-BR")} ({(restaurante.avaliacoes / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil avaliações) · {restaurante.categoria}
          </p>
          <div className="mt-3 flex items-center justify-between rounded-lg border border-cinza-linha px-3 py-2.5 text-[13px]">
            <span>
              <b>Padrão</b> · {restaurante.tempo_entrega} · {centavos(restaurante.taxa_entrega)}
            </span>
            <ChevronRight size={14} className="text-cinza" />
          </div>

          {fav && (
            <>
              <p className="mt-6 text-[17px] font-bold">Peça de novo</p>
              <ItemLinha item={fav} loja={restaurante.id} />
            </>
          )}
          {grupos.map((g) => (
            <div key={g.c}>
              <p className="mt-6 text-[17px] font-bold">{NOMES[g.c]}</p>
              <div className="divide-y divide-cinza-linha">
                {g.itens.map((i) => (
                  <ItemLinha key={i.id} item={i} loja={restaurante.id} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Palco>
  );
}

function ItemLinha({ item, loja }: { item: ItemMenu; loja: string }) {
  return (
    <Link href={`/app/loja/${loja}/item/${item.id}`} className="flex gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-snug">{item.nome}</p>
        {item.descricao && <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-cinza">{item.descricao}</p>}
        <p className="mt-1.5 text-[15px]">{centavos(item.preco_delivery!)}</p>
      </div>
      {item.foto && <Foto src={item.foto} largura={96} className="h-[88px] w-[96px] shrink-0 rounded-lg" />}
    </Link>
  );
}

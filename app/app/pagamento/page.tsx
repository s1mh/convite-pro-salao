// Tela 5: entrega e pagamento. "Fazer pedido" grava o pedido e só então decide o convite.
import { notFound } from "next/navigation";
import { Pagamento } from "@/components/cliente/pagamento";
import { Palco, type Decisao } from "@/components/cliente/palco";
import { buscarCliente } from "@/lib/servidor/dados";
import { lerSacola } from "@/lib/servidor/sacola";
import { clienteDemo } from "@/lib/servidor/visitante";

// Tela do celular: lê cookies e o banco a cada pedido. A navegação espera a próxima tela
// pronta, como num app, em vez de piscar "Carregando...".
export const instant = false;

export default async function PaginaPagamento({ searchParams }: PageProps<"/app/pagamento">) {
  const busca = await searchParams;
  const [s, cliente] = await Promise.all([lerSacola(busca), clienteDemo().then(buscarCliente)]);
  if (!s || !cliente) notFound();
  return (
    <Palco
      etapa="pedido"
      tela={{ numero: "5", nome: "Entrega e pagamento" }}
      decisoes={([
        { etiqueta: "Pagamento", tom: "dado", texto: "Pix genérico e endereço fictício. Nenhum dado real de pagamento." },
        busca.aviso === "limite" && { etiqueta: "Limite", tom: "falha", texto: "Muitos pedidos seguidos neste link. Espere um minuto e tente de novo." },
      ] as (Decisao | false | null | undefined)[]).filter((d): d is Decisao => !!d)}
    >
      <Pagamento
        loja={s.restaurante.id}
        item={s.item.id}
        qtd={s.qtd}
        nomeLoja={s.restaurante.nome}
        endereco={cliente.endereco}
        subtotal={s.subtotal}
        taxaEntrega={s.restaurante.taxa_entrega}
        taxaServico={s.taxaServico}
        tempo={s.restaurante.tempo_entrega}
        voltar={`/app/sacola?loja=${s.restaurante.id}&item=${s.item.id}&qtd=${s.qtd}`}
      />
    </Palco>
  );
}

// Tela 7: acompanhamento do pedido. O convite aparece como mais um cartão da pilha,
// só se a regra 6.2 aprovou, e só depois do pedido confirmado.
import { ChevronDown, ChevronRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Notificacao } from "@/components/cliente/notificacao";
import { Palco, Verificacoes, type Decisao } from "@/components/cliente/palco";
import { BotaoRedondo, EtiquetaVerde, Foto, FOTOS, Logo, MapaFalso } from "@/components/cliente/pecas";
import { centavos, dataCurta, horaMinuto, km } from "@/lib/formato";
import { distanciaKm } from "@/lib/regras/distancia";
import { buscarCliente, buscarItem, buscarPedido, buscarRestaurante, campanhaAtiva, conviteDoPedido, totalDoPedido, visitanteDoCliente } from "@/lib/servidor/dados";
import { clienteDemo } from "@/lib/servidor/visitante";

// Tela do celular: lê cookies e o banco a cada pedido. A navegação espera a próxima tela
// pronta, como num app, em vez de piscar "Carregando...".
export const instant = false;

export default async function Acompanhamento({ params, searchParams }: PageProps<"/app/pedido/[id]">) {
  const { id } = await params;
  const novo = (await searchParams).novo === "1";
  const [pedido, clienteId] = await Promise.all([buscarPedido(id), clienteDemo()]);
  if (!pedido || pedido.customer_id !== clienteId) notFound();
  const [restaurante, cliente, convite, campanha] = await Promise.all([
    buscarRestaurante(pedido.restaurant_id),
    buscarCliente(clienteId),
    conviteDoPedido(pedido.id),
    campanhaAtiva(pedido.restaurant_id, visitanteDoCliente(clienteId)),
  ]);
  if (!restaurante || !cliente) notFound();
  const prato = campanha ? await buscarItem(campanha.item_2por1) : null;

  const criado = new Date(pedido.criado_em).getTime();
  const previsao = `${horaMinuto(new Date(criado + 40 * 60000))} - ${horaMinuto(new Date(criado + 50 * 60000))}`;
  const qtd = pedido.itens.reduce((t, i) => t + i.quantidade, 0);
  const d = pedido.decisao_convite;
  const distancia = km(distanciaKm(cliente, restaurante));

  const decisoes: Decisao[] = [
    { etiqueta: "Momento", tom: "dado", texto: `Pedido confirmado às ${horaMinuto(pedido.criado_em)}. Só agora o sistema decide se o cliente recebe o convite.` },
  ];
  if (d) {
    decisoes.push({
      etiqueta: "Quem recebe o convite",
      tom: "regra",
      texto: (
        <>
          {d.elegivel ? (
            <>
              Recebe o convite de <b>{d.tipo === "primeira_visita" ? "primeira visita" : "volta"}</b>
              {d.faltamSelos ? ` (faltam ${d.faltamSelos} selos)` : ""}:
            </>
          ) : (
            <>
              <b>Não recebe o convite.</b> A condição que barrou está em vermelho:
            </>
          )}
          <Verificacoes itens={d.verificacoes} />
        </>
      ),
    });
    if (d.elegivel && convite) {
      const o = convite.texto_origem;
      const tamanho = `título com ${convite.titulo.length} de 40 caracteres e texto com ${convite.texto.length} de 120`;
      decisoes.push(
        o?.ia
          ? {
              etiqueta: "IA escreveu",
              tom: "ia",
              texto: `A IA escreveu o título e o texto do convite${o.cache ? " (reaproveitado: ela já tinha escrito para este cliente e esta campanha)" : ""}. Depois, o código conferiu se os dias, horários, pratos e benefícios citados batem com a campanha: ${tamanho}. Versão do prompt: ${o.versao}.`,
            }
          : {
              etiqueta: "Texto padrão",
              tom: "falha",
              texto: (
                <>
                  A IA não foi usada, então o convite saiu com o texto padrão, escrito no código: {tamanho}.
                  {o?.problemas.length ? <span className="mt-1 block text-zinc-500">Motivo: {o.problemas.slice(-2).join(" · ")}</span> : null}
                </>
              ),
            },
      );
    }
    if (!d.elegivel && d.verificacoes.some((v) => v.regra === "grupo_teste" && !v.ok))
      decisoes.push({ etiqueta: "Medição", tom: "dado", texto: "Ela cumpre todas as outras condições. Por isso conta no grupo de controle: os Resultados comparam quem recebeu o convite com clientes como ela, que não receberam." });
  }

  return (
    <Palco etapa="acompanhamento" tela={{ numero: "7", nome: "Acompanhamento do pedido" }} decisoes={decisoes} campanha={d?.elegivel && convite ? campanha : null}>
      <div className="relative min-h-full bg-cinza-claro pb-8">
        {novo && <Notificacao titulo="Pedido confirmado" texto={`${restaurante.nome} já começou a preparar o pedido.`} />}
        <div className="relative h-[230px]">
          <MapaFalso className="h-full w-full" />
          <div className="absolute inset-x-0 top-3 flex items-center justify-between px-4 sm:top-12">
            <BotaoRedondo rotulo="Voltar" href="/app">
              <ChevronDown size={20} />
            </BotaoRedondo>
            <div className="flex gap-2">
              <span className="rounded-full bg-white px-3 py-2 text-xs font-semibold shadow-sm">Ajuda</span>
              <BotaoRedondo rotulo="Conversar">
                <MessageCircle size={17} />
              </BotaoRedondo>
            </div>
          </div>
        </div>

        <div className="relative -mt-6 space-y-2 px-3">
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <p className="text-[17px] font-bold leading-tight">Seu pedido está sendo preparado</p>
            <div className="mt-3 flex gap-1">
              {[1, 1, 0, 0].map((ativo, i) => (
                <span key={i} className={`h-1 flex-1 rounded-full ${ativo ? "bg-verde-icone" : "bg-cinza-linha"}`} />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-cinza">
                Previsão de entrega: <b className="font-semibold text-tinta">{previsao}</b>
              </span>
              <ChevronDown size={16} className="text-cinza" />
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-white p-4">
            <Logo sigla={restaurante.logo_sigla} cor={restaurante.logo_cor} />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-semibold">{restaurante.nome}</p>
              <p className="text-xs text-cinza">
                {qtd} {qtd > 1 ? "itens" : "item"} · {centavos(totalDoPedido(pedido))} · Pix
              </p>
              <p className="truncate text-xs text-cinza">{cliente.endereco}</p>
            </div>
            <ChevronRight size={16} className="text-cinza" />
          </div>

          {convite && (
            <div className="rounded-lg bg-white pb-4 pt-4">
              <p className="px-4 text-[15px] font-bold">Pra comer fora</p>
              <Link href={`/app/comer-fora/${restaurante.id}`} className="mt-3 block px-4">
                <div className="overflow-hidden rounded-lg border border-cinza-linha">
                  <div className="relative">
                    <Foto src={convite.tipo === "primeira_visita" ? FOTOS.lasanhaTravessa : (prato?.foto ?? FOTOS.salao)} largura={330} className="h-[150px]" />
                    <span className="absolute left-2 top-2">
                      <EtiquetaVerde>{convite.tipo === "primeira_visita" ? "2 por 1" : campanha?.bonus_tipo === "cortesia" ? "Cortesia" : "Selo em dobro"}</EtiquetaVerde>
                    </span>
                  </div>
                  <div className="flex gap-3 p-3">
                    <Logo sigla={restaurante.logo_sigla} cor={restaurante.logo_cor} tamanho={32} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-semibold leading-snug">{convite.titulo}</p>
                      <p className="mt-0.5 text-[13px] leading-snug text-cinza">{convite.texto}</p>
                      <p className="mt-2 text-xs text-cinza">
                        {restaurante.nome} · {distancia}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          )}

          <div className="rounded-lg bg-white p-4">
            <p className="text-[15px] font-bold">Histórico do pedido</p>
            <ol className="mt-3 space-y-3 border-l-2 border-verde-icone pl-4 text-sm">
              <li>
                Pedido feito <span className="text-cinza">· {dataCurta(pedido.criado_em)}, {horaMinuto(pedido.criado_em)}</span>
              </li>
              <li>
                Pedido confirmado e sendo preparado <span className="text-cinza">· {horaMinuto(new Date(criado + 60000))}</span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </Palco>
  );
}

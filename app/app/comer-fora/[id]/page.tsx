// Tela 8: página do restaurante no Comer Fora. Benefícios, comparação (6.4), horários
// tranquilos e "Salvar benefício". Depois de salvo, o botão vira "Check-in" (porta do GPS).
import { Check, ChevronDown, ChevronLeft, Clock, MapPin, Navigation, Share } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { salvar } from "@/app/app/acoes";
import { Palco, type Decisao } from "@/components/cliente/palco";
import { BotaoRedondo, Foto, Logo, MapaFalso, Pilula } from "@/components/cliente/pecas";
import { centavos, dataCurta, km, pct, siglaDia } from "@/lib/formato";
import { compararDeliverySalao } from "@/lib/regras/comparacao";
import { distanciaKm } from "@/lib/regras/distancia";
import { dentroDaJanela, mesmoDia } from "@/lib/regras/horario";
import { margemCortesia, margemDoisPorUm, margemSeloDobro } from "@/lib/regras/margem";
import {
  buscarCardapio,
  buscarCliente,
  buscarOcupacao,
  buscarRestaurante,
  campanhaAtiva,
  visitanteDoCliente,
  cartelaAberta,
  conviteAberto,
  totalDoPedido,
  ultimoPedido,
  usoDoisPorUm,
} from "@/lib/servidor/dados";
import { agora } from "@/lib/servidor/relogio";
import { clienteDemo } from "@/lib/servidor/visitante";

// Tela do celular: lê cookies e o banco a cada pedido. A navegação espera a próxima tela
// pronta, como num app, em vez de piscar "Carregando...".
export const instant = false;

export default async function ComerFora({ params }: PageProps<"/app/comer-fora/[id]">) {
  const { id } = await params;
  const clienteId = await clienteDemo();
  const [restaurante, cliente, campanha, cardapio, uso, cartela, pedido, ocupacao, momento] = await Promise.all([
    buscarRestaurante(id),
    buscarCliente(clienteId),
    campanhaAtiva(id, visitanteDoCliente(clienteId)),
    buscarCardapio(id),
    usoDoisPorUm(clienteId, id),
    cartelaAberta(clienteId, id),
    ultimoPedido(clienteId, id),
    buscarOcupacao(id),
    agora(),
  ]);
  if (!restaurante || !cliente || !restaurante.participa_comer_fora) notFound();
  const convite = campanha ? await conviteAberto(clienteId, campanha.id) : null;
  const item = (i: string | null) => cardapio.find((x) => x.id === i) ?? null;
  const prato = campanha ? item(campanha.item_2por1) : null;
  const bonus = campanha ? item(campanha.bonus_item) : null;
  // Quem já tem cartela aberta segue com ela (total e prêmio de quando começou), mesmo se a campanha mudar.
  const premio = campanha ? item(cartela?.premio_item ?? campanha.premio_item) : null;
  const salvo = convite?.status === "salvo";
  const comparacao = pedido && prato && !uso ? compararDeliverySalao(pedido, prato) : null;
  const itemHoje = pedido?.itens[0];
  const dias = campanha ? campanha.dias.map((d) => `${siglaDia(d)} ${campanha.hora_inicio}h-${campanha.hora_fim}h`) : [];
  const diasCurto = campanha ? campanha.dias.map(siglaDia).join(" e ") : "";
  const aberto = (() => {
    const h = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hourCycle: "h23", timeZone: "America/Sao_Paulo" }).format(momento));
    return h >= restaurante.abre && h < restaurante.fecha;
  })();

  const f = { ticket_mesa: restaurante.ticket_mesa ?? 0, custo_mesa: restaurante.custo_mesa ?? 0, margem_minima: restaurante.margem_minima };
  const ocioso = campanha
    ? ocupacao.filter((o) => campanha.dias.includes(o.dia_semana) && o.hora >= campanha.hora_inicio && o.hora < campanha.hora_fim)
    : [];
  const mediaOcioso = ocioso.length ? ocioso.reduce((t, o) => t + o.ocupacao_media, 0) / ocioso.length : null;

  const decisoes: Decisao[] = [];
  if (comparacao && itemHoje)
    decisoes.push({
      etiqueta: "Comparação",
      tom: "regra",
      texto: `Mostra o que a pessoa leva: o pedido de delivery de hoje (${centavos(comparacao.hoje)} com entrega e serviço) e 2 pratos pelo preço de 1 no salão (${centavos(comparacao.salao.total)}). Nunca fala mal do delivery.`,
    });
  if (campanha && prato)
    decisoes.push({
      etiqueta: "Trava de margem",
      tom: "regra",
      texto: (
        <>
          Cada oferta precisa deixar lucro. Mesa de 2: conta média {centavos(f.ticket_mesa)}, custo {centavos(f.custo_mesa)}, lucro mínimo de {pct(f.margem_minima)}.
          <ul className="mt-1 space-y-0.5">
            <li>✓ 2 por 1 ({prato.nome}): {pct(margemDoisPorUm(prato.preco_salao ?? 0, f))}</li>
            {campanha.bonus_tipo === "cortesia" && bonus ? (
              <li>
                ✓ Cortesia ({bonus.nome}, custo {centavos(bonus.custo)}): {pct(margemCortesia(bonus.custo, f))}
              </li>
            ) : (
              premio && <li>✓ Selo em dobro: {pct(margemSeloDobro(premio.custo, campanha.selos_cartela, f))}</li>
            )}
          </ul>
        </>
      ),
    });
  if (campanha)
    decisoes.push({
      etiqueta: "Horário tranquilo",
      tom: "regra",
      texto: `O convite só aponta para horas com o salão abaixo de 40% ocupado. Nesses horários, a ocupação média é de ${mediaOcioso !== null ? pct(mediaOcioso) : "–"}. A cortesia vale só neles.`,
    });
  decisoes.push({
    etiqueta: "Carteira",
    tom: "dado",
    texto: convite
      ? salvo
        ? `Benefício salvo em ${dataCurta(convite.salvo_em!)}, vale até ${dataCurta(convite.expira_em)}. Nada é cobrado nem reservado. Para o check-in, use o QR da mesa (atalhos) ou o botão “Check-in”, que confere o GPS.`
        : "Convite mostrado, ainda não salvo. “Salvar benefício” guarda na carteira por 30 dias."
      : "Sem convite aberto. O cliente ainda pode fazer check-in pelo botão (GPS) ou pelo QR da mesa.",
  });
  if (uso) decisoes.push({ etiqueta: "Uso único", tom: "regra", texto: `2 por 1 usado em ${dataCurta(uso.usado_em)}: vale uma vez por cliente em cada restaurante.` });

  return (
    <Palco etapa={convite && !salvo ? "comer_fora" : "comer_fora_salvo"} tela={{ numero: "8", nome: `${restaurante.nome} no Comer Fora` }} decisoes={decisoes} campanha={campanha} escuro>
      <div className="relative min-h-full bg-white">
        <div className="relative">
          <Foto src={restaurante.foto_capa} largura={390} className="h-[220px]" />
          <div className="absolute inset-x-0 top-3 flex justify-between px-4 sm:top-12">
            <BotaoRedondo rotulo="Voltar" href="/app">
              <ChevronLeft size={20} />
            </BotaoRedondo>
            <BotaoRedondo rotulo="Compartilhar">
              <Share size={16} />
            </BotaoRedondo>
          </div>
        </div>

        <div className="relative -mt-4 rounded-t-2xl bg-white px-4 pt-4">
          <div className="flex items-start gap-3">
            <Logo sigla={restaurante.logo_sigla} cor={restaurante.logo_cor} tamanho={44} />
            <div className="flex-1">
              <p className="text-lg font-bold leading-tight">{restaurante.nome}</p>
              <p className="text-[13px] text-cinza">
                {km(distanciaKm(cliente, restaurante))} · {restaurante.categoria} · {restaurante.faixa_preco}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-[13px]">
                <span className={`font-semibold ${aberto ? "text-verde-icone" : "text-cinza"}`}>● {aberto ? "Aberto agora" : "Fechado agora"}</span>
                <span className="text-cinza">
                  · {restaurante.abre}:00-{restaurante.fecha}:00
                </span>
                <ChevronDown size={13} className="text-cinza" />
              </p>
            </div>
          </div>
          <span className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-cinza-claro py-2.5 text-sm font-semibold">
            Como chegar <Navigation size={14} />
          </span>

          <div className="mt-4 flex gap-6 border-b border-cinza-linha text-sm">
            <span className="border-b-2 border-tinta pb-2 font-semibold">Benefícios</span>
            <span className="pb-2 text-cinza">Fotos</span>
            <span className="pb-2 text-cinza">Sobre</span>
          </div>

          {campanha && prato && (
            <>
              <p className="mt-5 text-[17px] font-bold">Benefícios pra você</p>
              <div className="sem-barra -mx-4 mt-3 flex gap-3 overflow-x-auto px-4">
                <CartaoBeneficio
                  foto={prato.foto}
                  titulo="2 por 1 na primeira visita"
                  texto={prato.nome}
                  etiquetas={campanha.dois_por_um_so_no_horario ? [diasCurto, `${campanha.hora_inicio}h-${campanha.hora_fim}h`] : ["Todos os dias"]}
                  usadoEm={uso ? dataCurta(uso.usado_em) : undefined}
                />
                {campanha.bonus_tipo === "cortesia" && bonus ? (
                  <CartaoBeneficio foto={bonus.foto} titulo="Cortesia no horário tranquilo" texto={`${bonus.nome} na compra de um prato`} etiquetas={[diasCurto, `${campanha.hora_inicio}h-${campanha.hora_fim}h`]} />
                ) : (
                  <CartaoBeneficio titulo="Selo em dobro" texto="No horário tranquilo, o check-in vale 2 selos" etiquetas={[diasCurto, `${campanha.hora_inicio}h-${campanha.hora_fim}h`]} />
                )}
                <CartaoCartela
                  total={cartela?.selos_necessarios ?? campanha.selos_cartela}
                  selos={cartela?.selos ?? 0}
                  texto={`Ganhe ${premio ? premio.nome.toLowerCase() : "um prêmio"} no último selo`}
                />
              </div>
            </>
          )}

          {comparacao && itemHoje && prato && (
            <>
              <p className="mt-6 text-[17px] font-bold">{mesmoDia(pedido!.criado_em, momento) ? "Hoje e no salão" : "Delivery e salão"}</p>
              <div className="mt-2 divide-y divide-cinza-linha text-sm">
                <div className="flex justify-between gap-3 py-2.5">
                  <span className="text-cinza">{mesmoDia(pedido!.criado_em, momento) ? "Seu pedido de hoje" : "Seu último pedido"}</span>
                  <span className="text-right">
                    {itemHoje.quantidade} {itemHoje.nome.split(" ")[0].toLowerCase()} · {centavos(totalDoPedido(pedido!))} com entrega
                  </span>
                </div>
                <div className="flex justify-between gap-3 py-2.5">
                  <span className="text-cinza">No salão, com o 2 por 1</span>
                  <span className="text-right font-semibold">
                    2 {prato.nome.split(" ")[0].toLowerCase()}s · {centavos(comparacao.salao.total)}
                  </span>
                </div>
              </div>
            </>
          )}

          {campanha && (
            <>
              <p className="mt-6 text-[17px] font-bold">Horários tranquilos</p>
              <p className="text-[13px] text-cinza">Mesa sobrando e o bônus valendo{dentroDaJanela(momento, campanha) ? " · agora" : ""}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {dias.map((h) => (
                  <span key={h} className="flex items-center gap-1 rounded-lg border border-cinza-linha px-3 py-2 text-sm">
                    <Clock size={13} className="text-cinza" /> {h}
                  </span>
                ))}
              </div>
            </>
          )}

          <p className="mt-6 text-[17px] font-bold">O que você pode aproveitar</p>
          <div className="mt-2 grid grid-cols-2 gap-y-2 text-[13px] text-cinza">
            {["Familiar", "Vinho em taça", "Wi-fi", "Aceita reservas"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check size={13} /> {t}
              </span>
            ))}
          </div>

          <p className="mt-6 text-[17px] font-bold">Localização</p>
          <div className="mt-2 h-[110px] overflow-hidden rounded-lg">
            <MapaFalso className="h-full w-full" />
          </div>
          <p className="mt-2 flex items-center gap-1 text-[13px] text-cinza">
            <MapPin size={13} /> {restaurante.endereco}
          </p>
        </div>

        <div className="sticky bottom-0 mt-6 border-t border-cinza-linha bg-white p-3">
          {salvo && (
            <p className="mb-2 flex items-center justify-center gap-1 text-xs font-semibold text-verde">
              <Check size={13} strokeWidth={3} /> Benefício salvo · válido até {dataCurta(convite!.expira_em)}
            </p>
          )}
          <div className="flex gap-2">
            <span className="flex-1 rounded-lg bg-cinza-claro py-3 text-center text-sm font-semibold">Avaliar</span>
            {convite && !salvo ? (
              <form action={salvar} className="flex-1">
                <input type="hidden" name="convite" value={convite.id} />
                <button className="w-full rounded-lg bg-preto py-3 text-sm font-semibold text-white">Salvar benefício</button>
              </form>
            ) : (
              <Link href={`/app/comer-fora/${restaurante.id}/checkin`} className="flex-1 rounded-lg bg-preto py-3 text-center text-sm font-semibold text-white">
                Check-in
              </Link>
            )}
          </div>
        </div>
      </div>
    </Palco>
  );
}

function CartaoBeneficio({ foto, titulo, texto, etiquetas, usadoEm }: { foto?: string | null; titulo: string; texto: string; etiquetas: string[]; usadoEm?: string }) {
  return (
    <div className={`relative flex w-[250px] shrink-0 gap-3 rounded-lg border border-cinza-linha p-2.5 ${usadoEm ? "opacity-60 grayscale" : ""}`}>
      <Foto src={foto ?? null} largura={72} className="h-[72px] w-[72px] shrink-0 rounded-md" />
      <div className="min-w-0">
        <p className="text-[13px] font-semibold leading-snug">{titulo}</p>
        <p className="text-xs leading-snug text-cinza">{texto}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">{usadoEm ? <Pilula>Utilizou em {usadoEm}</Pilula> : etiquetas.map((e) => <Pilula key={e}>{e}</Pilula>)}</div>
      </div>
    </div>
  );
}

function CartaoCartela({ total, selos, texto }: { total: number; selos: number; texto: string }) {
  return (
    <div className="flex w-[250px] shrink-0 gap-3 rounded-lg border border-cinza-linha p-2.5">
      <div className="flex h-[72px] w-[72px] shrink-0 flex-wrap content-center justify-center gap-1 rounded-md bg-vermelho-claro p-2">
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} className={`h-3.5 w-3.5 rounded-full border-2 border-vermelho ${i < selos ? "bg-vermelho" : ""}`} />
        ))}
      </div>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold leading-snug">Cartela de {total} selos</p>
        <p className="text-xs leading-snug text-cinza">{texto}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          <Pilula>{selos > 0 ? `${selos} de ${total} selos` : "Todos os dias"}</Pilula>
        </div>
      </div>
    </div>
  );
}

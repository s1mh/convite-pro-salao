// A ponte entre os dois lados da demo (fica sempre nos bastidores, nunca dentro do celular
// nem da tela do portal): qual campanha o Lucas está vendo e de onde ela veio.
import { ArrowRight, Megaphone, Smartphone } from "lucide-react";
import Link from "next/link";
import { verNoCelular } from "@/app/app/acoes";
import { dataCurta, faixaHoras, horaMinuto, listaDias } from "@/lib/formato";
import { buscarCardapio, type CampanhaCompleta } from "@/lib/servidor/dados";

async function linhasDaCampanha(c: CampanhaCompleta) {
  const cardapio = await buscarCardapio(c.restaurant_id);
  const nome = (id: string | null) => cardapio.find((i) => i.id === id)?.nome.toLowerCase() ?? "–";
  return [
    ["2 por 1", nome(c.item_2por1)],
    ["Bônus", c.bonus_tipo === "cortesia" ? `${nome(c.bonus_item)} de cortesia` : "selo em dobro"],
    ["Quando", `${listaDias(c.dias)}, das ${faixaHoras(c.hora_inicio, c.hora_fim)}`],
    ["Cartela", `${c.selos_cartela} selos, prêmio: ${nome(c.premio_item)}`],
  ] as const;
}

function origem(c: CampanhaCompleta) {
  if (!c.visitante) return "Campanha de exemplo da Nonna Rosa, aprovada pela Dona Márcia no copiloto.";
  return c.aprovada_em ? `Campanha que você aprovou no copiloto, às ${horaMinuto(c.aprovada_em)} de ${dataCurta(c.aprovada_em)}.` : "Campanha que você aprovou no copiloto.";
}

// Lado do cliente: telas 7 e 8.
export async function OrigemDaOferta({ campanha }: { campanha: CampanhaCompleta }) {
  const linhas = await linhasDaCampanha(campanha);
  return (
    <div className="rounded-xl border-2 border-zinc-900 bg-white p-4">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        <Megaphone size={13} /> De onde vem esta oferta
      </p>
      <p className="mt-1.5 leading-snug">{origem(campanha)}</p>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 rounded-lg bg-zinc-50 px-3 py-2">
        {linhas.map(([rotulo, valor]) => (
          <div key={rotulo} className="contents">
            <dt className="text-zinc-500">{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      <Link href="/restaurante/copiloto" className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-3 py-2 font-medium text-white hover:bg-zinc-700">
        {campanha.visitante ? "Mudar a campanha no lado do restaurante" : "Criar a campanha no lado do restaurante"} <ArrowRight size={14} />
      </Link>
    </div>
  );
}

// Lado do restaurante: em todas as telas do portal.
export async function CampanhaNoCelular({ campanha }: { campanha: CampanhaCompleta | null }) {
  const propria = !!campanha?.visitante;
  return (
    <div className={`rounded-xl p-4 ${propria ? "border-2 border-emerald-500 bg-emerald-50" : "bg-white"}`}>
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        <Smartphone size={13} /> O que o Lucas vê no celular
      </p>
      <p className="mt-1.5 leading-snug">
        {propria ? (
          <>
            <b>Sua campanha está no ar.</b> O Lucas vê esta oferta no convite, logo depois do próximo pedido de delivery.
          </>
        ) : (
          <>O Lucas vê a campanha de exemplo. Aprove a sua no Copiloto e ela passa a valer no celular dele, só para você.</>
        )}
      </p>
      {campanha && (
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 rounded-lg bg-white/70 px-3 py-2">
          {(await linhasDaCampanha(campanha)).map(([rotulo, valor]) => (
            <div key={rotulo} className="contents">
              <dt className="text-zinc-500">{rotulo}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
      )}
      <form action={verNoCelular} className="mt-3">
        <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-3 py-2.5 text-[13px] font-semibold text-white hover:bg-zinc-700">
          <Smartphone size={15} /> Ver no celular do Lucas
        </button>
      </form>
      <p className="mt-1.5 text-center text-[11px] text-zinc-500">
        Recomeça a demo do Lucas, para o convite sair com esta campanha.{" "}
        <Link href="/app" className="underline">
          Ou volte de onde parou
        </Link>
        .
      </p>
    </div>
  );
}

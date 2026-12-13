import { headers } from "next/headers";
import Link from "next/link";
import QRCode from "qrcode";
import { Suspense } from "react";
import { Logo } from "@/components/cliente/pecas";
import { BastidoresRestaurante } from "@/components/restaurante/bastidores-restaurante";
import { BotaoGerarDeNovo, BotaoImprimir } from "@/components/restaurante/botoes";
import { Carregando, Cartao, ComBastidores, DecisaoRestaurante, Titulo } from "@/components/restaurante/pecas";
import { faixaHoras, listaDias } from "@/lib/formato";
import { LIMITES_MATERIAIS } from "@/lib/ia/materiais";
import { caminhoCheckin } from "@/lib/regras/qr";
import { buscarCardapio, campanhaAtiva } from "@/lib/servidor/dados";
import { lerMateriais, restauranteDemo } from "@/lib/servidor/restaurante";
import { idVisitante } from "@/lib/servidor/visitante";

// Texto fixo do display impresso (vem no kit do iFood): vale para qualquer campanha.
const TEXTO_DISPLAY = "Faça check-in pelo app do iFood e junte selos na sua cartela.";

export default function PaginaMateriais() {
  return (
    <Suspense fallback={<Carregando />}>
      <Materiais />
    </Suspense>
  );
}

async function Materiais() {
  const r = await restauranteDemo();
  const [campanha, cardapio, h] = await Promise.all([campanhaAtiva(r.id, await idVisitante()), buscarCardapio(r.id), headers()]);
  if (!campanha)
    return (
      <ComBastidores bastidores={<BastidoresRestaurante />}>
        <Titulo titulo="Materiais do salão" subtitulo="Textos da campanha e o display com QR" />
        <Cartao>
          <p className="text-sm text-cinza">
            Nenhuma campanha no ar.{" "}
            <Link href="/restaurante/copiloto" className="font-medium text-vermelho underline">
              Crie uma no copiloto
            </Link>
            .
          </p>
        </Cartao>
      </ComBastidores>
    );

  const materiais = lerMateriais(campanha);
  const nome = (id: string | null) => cardapio.find((i) => i.id === id)?.nome.toLowerCase() ?? "";
  const origem = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  // Um QR só, igual em todas as mesas e no balcão.
  const url = origem + caminhoCheckin(r.id, process.env.QR_SECRET!);
  const svg = await QRCode.toString(url, { type: "svg", margin: 0, color: { dark: "#151515", light: "#ffffff" } });
  const quando = `${listaDias(campanha.dias)}, das ${faixaHoras(campanha.hora_inicio, campanha.hora_fim)}`;

  return (
    <ComBastidores
      bastidores={
        <BastidoresRestaurante>
          {materiais &&
            (materiais.usou_fallback ? (
              <DecisaoRestaurante etiqueta="Texto padrão" tom="falha">
                A IA não foi usada (ou escreveu algo que não batia com a campanha), então valem os textos padrão, escritos no código.
              </DecisaoRestaurante>
            ) : (
              <DecisaoRestaurante etiqueta="IA escreveu" tom="ia">
                Versão do prompt: {materiais.versao}. O código conferiu cada dia, horário, item e benefício citado; qualquer coisa fora da campanha descartaria o texto. Preço e porcentagem
                nunca são escritos pela IA.
              </DecisaoRestaurante>
            ))}
          <DecisaoRestaurante etiqueta="Display fixo" tom="regra">
            O display da mesa vem no kit do iFood e não leva oferta, dia nem horário: imprime uma vez só. É um QR só por restaurante, igual em todas as mesas e no balcão. Ele tem uma assinatura secreta: ninguém monta o QR de outro restaurante.
          </DecisaoRestaurante>
        </BastidoresRestaurante>
      }
    >
      <Titulo
        titulo="Materiais do salão"
        subtitulo={`2 por 1 na ${nome(campanha.item_2por1)} · ${campanha.bonus_tipo === "cortesia" ? `${nome(campanha.bonus_item)} de cortesia` : "selo em dobro"} · ${quando}`}
        acao={<BotaoImprimir />}
      />

      <div className="print:hidden">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-semibold">Textos da campanha</p>
          <BotaoGerarDeNovo rotulo={materiais ? "Gerar de novo" : "Escrever os textos"} />
        </div>
        {materiais ? (
          <div className="grid gap-4 lg:grid-cols-3">
            <Texto titulo="Roteiro do garçom" detalhe="Até 3 frases, 15 segundos de fala" texto={materiais.roteiro_garcom} />
            <Texto titulo="Recado do restaurante" detalhe={`Aparece no cartão do benefício · até ${LIMITES_MATERIAIS.recado}`} texto={materiais.recado} />
            <Texto titulo="Mensagem do CRM" detalhe={`Para quem veio uma vez e não voltou · até ${LIMITES_MATERIAIS.crm}`} texto={materiais.crm} revisar />
          </div>
        ) : (
          <Cartao>
            <p className="text-sm text-cinza">Os textos ainda não foram escritos para esta campanha.</p>
          </Cartao>
        )}
        <p className="mb-3 mt-8 font-semibold">Display com QR</p>
        <p className="-mt-2 mb-3 text-xs text-cinza">
          Um QR só, o mesmo em todas as mesas e no balcão. Imprima quantas cópias quiser, uma vez: a oferta do momento aparece no app depois que o cliente escaneia.
          Clique no display para testar o check-in.
        </p>
      </div>

      <a href={url} target="_blank" className="block w-56 break-inside-avoid rounded-xl border border-cinza-linha bg-white p-5 text-center hover:border-tinta print:mx-auto print:w-80 print:rounded-none">
        <div className="flex items-center justify-center gap-2">
          <Logo sigla={r.logo_sigla} cor={r.logo_cor} tamanho={24} />
          <p className="text-sm font-semibold">{r.nome}</p>
        </div>
        <div className="mx-auto mt-4 w-full max-w-40" dangerouslySetInnerHTML={{ __html: svg }} />
        <p className="mt-4 text-[12px] leading-snug text-cinza">{TEXTO_DISPLAY}</p>
      </a>
    </ComBastidores>
  );
}

function Texto({ titulo, detalhe, texto, revisar = false }: { titulo: string; detalhe: string; texto: string; revisar?: boolean }) {
  return (
    <Cartao>
      <p className="text-sm font-semibold">{titulo}</p>
      <p className="text-xs text-cinza">
        {detalhe} · {texto.length} caracteres
      </p>
      <p className="mt-3 leading-relaxed">{texto}</p>
      {revisar && <p className="mt-3 text-xs text-cinza">A Dona Márcia revisa antes de enviar. Só vai para quem aceitou receber ofertas no check-in.</p>}
    </Cartao>
  );
}

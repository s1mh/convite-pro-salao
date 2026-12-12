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
import { lerMateriais, mesasDoRestaurante, restauranteDemo } from "@/lib/servidor/restaurante";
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
  const [campanha, cardapio, mesas, h] = await Promise.all([campanhaAtiva(r.id, await idVisitante()), buscarCardapio(r.id), mesasDoRestaurante(r.id), headers()]);
  if (!campanha)
    return (
      <ComBastidores bastidores={<BastidoresRestaurante />}>
        <Titulo titulo="Materiais do salão" subtitulo="Textos da campanha e o display de mesa com QR" />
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
  const qrs = await Promise.all(
    mesas.map(async (m) => {
      const url = origem + caminhoCheckin(m.id, process.env.QR_SECRET!);
      return { mesa: m, url, svg: await QRCode.toString(url, { type: "svg", margin: 0, color: { dark: "#151515", light: "#ffffff" } }) };
    }),
  );
  const quando = `${listaDias(campanha.dias)}, das ${faixaHoras(campanha.hora_inicio, campanha.hora_fim)}`;

  return (
    <ComBastidores
      bastidores={
        <BastidoresRestaurante>
          {materiais &&
            (materiais.usou_fallback ? (
              <DecisaoRestaurante etiqueta="Texto padrão" tom="falha">
                A IA não foi usada (ou escreveu algo que não batia com a campanha), então valem os textos padrão do código (7.2).
              </DecisaoRestaurante>
            ) : (
              <DecisaoRestaurante etiqueta="IA escreveu" tom="ia">
                Prompt {materiais.versao}. O código conferiu cada dia, horário, item e benefício citado; qualquer coisa fora da campanha descartaria o texto. Preço e porcentagem
                nunca são escritos pela IA.
              </DecisaoRestaurante>
            ))}
          <DecisaoRestaurante etiqueta="Display fixo" tom="regra">
            O display da mesa vem no kit do iFood e não leva oferta, dia nem horário: imprime uma vez só. O QR é assinado (HMAC do id da mesa): ninguém monta o QR de outra mesa.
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
        <p className="mb-3 mt-8 font-semibold">Display de mesa com QR</p>
        <p className="-mt-2 mb-3 text-xs text-cinza">Imprima uma vez e deixe na mesa. A oferta do momento aparece no app depois que o cliente escaneia. Clique em um para testar o check-in.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 print:grid-cols-2 print:gap-6">
        {qrs.map(({ mesa, url, svg }) => (
          <a key={mesa.id} href={url} target="_blank" className="block break-inside-avoid rounded-xl border border-cinza-linha bg-white p-4 text-center hover:border-tinta print:rounded-none">
            <div className="flex items-center justify-center gap-2">
              <Logo sigla={r.logo_sigla} cor={r.logo_cor} tamanho={22} />
              <p className="text-xs font-semibold">{r.nome}</p>
            </div>
            <div className="mx-auto mt-3 w-full max-w-36" dangerouslySetInnerHTML={{ __html: svg }} />
            <p className="mt-3 text-sm font-semibold">Mesa {mesa.numero}</p>
            <p className="mt-1 text-[11px] leading-snug text-cinza">{TEXTO_DISPLAY}</p>
          </a>
        ))}
      </div>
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

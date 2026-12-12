import Link from "next/link";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { Suspense } from "react";
import { Carregando, LogoRestaurante } from "@/components/app/pecas";
import { BotaoGerarDeNovo, BotaoImprimir } from "@/components/restaurante/botoes";
import { Cartao, SeloOrigem, Titulo } from "@/components/restaurante/pecas";
import { faixaHoras, listaDias, reais } from "@/lib/formato";
import { caminhoCheckin } from "@/lib/regras/qr";
import { buscarRestaurante, campanhaAtiva, RESTAURANTE_DEMO } from "@/lib/servidor/dados";
import { agora } from "@/lib/servidor/relogio";
import { materiaisDaCampanha, mesasDoRestaurante } from "@/lib/servidor/restaurante";

// Texto fixo do display impresso: vale para qualquer campanha.
const TEXTO_DISPLAY = "Faça check-in pelo app do iFood e veja o benefício de hoje.";

export default function PaginaMateriais() {
  return (
    <Suspense fallback={<Carregando />}>
      <Materiais />
    </Suspense>
  );
}

async function Materiais() {
  const momento = await agora();
  const [restaurante, campanha, mesas, h] = await Promise.all([
    buscarRestaurante(RESTAURANTE_DEMO),
    campanhaAtiva(RESTAURANTE_DEMO, momento),
    mesasDoRestaurante(RESTAURANTE_DEMO),
    headers(),
  ]);
  if (!restaurante) return <p>Restaurante não encontrado. Rode o seed.</p>;
  if (!campanha)
    return (
      <>
        <Titulo titulo="Materiais do salão" subtitulo="Textos para divulgar a campanha e o QR de cada mesa" />
        <Cartao>
          <p className="text-sm text-cinza">
            Nenhuma campanha no ar. <Link href="/restaurante/copiloto" className="font-medium text-vermelho underline">Crie uma no copiloto</Link>.
          </p>
        </Cartao>
      </>
    );

  const materiais = await materiaisDaCampanha(campanha.id);
  const origem = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const qrs = await Promise.all(
    mesas.map(async (m) => {
      const url = origem + caminhoCheckin(m.id, process.env.QR_SECRET!);
      return { mesa: m, url, svg: await QRCode.toString(url, { type: "svg", margin: 0, color: { dark: "#151515", light: "#ffffff" } }) };
    }),
  );
  const quando = `${listaDias(campanha.dias)}, das ${faixaHoras(campanha.hora_inicio, campanha.hora_fim)}`;

  return (
    <>
      <Titulo titulo="Materiais do salão" subtitulo={`Campanha no ar: ${reais(campanha.desconto_reais)} por visita, ${quando}`} acao={<BotaoImprimir />} />

      <div className="print:hidden">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <p className="font-semibold">Textos da campanha</p>
            {materiais && <SeloOrigem usouFallback={materiais.usou_fallback} />}
          </div>
          <BotaoGerarDeNovo rotulo={materiais ? "Escrever de novo" : "Escrever os textos"} />
        </div>
        {materiais ? (
          <div className="grid gap-4 lg:grid-cols-3">
            <Texto titulo="Aviso do balcão (opcional)" detalhe="Para lousa ou TV, muda com a campanha" texto={materiais.aviso_balcao} />
            <Texto titulo="Roteiro do garçom" detalhe="15 segundos de fala" texto={materiais.roteiro_garcom} />
            <Texto titulo="Post para as redes" detalhe="Até 280 caracteres" texto={materiais.post} />
          </div>
        ) : (
          <Cartao>
            <p className="text-sm text-cinza">Os textos ainda não foram escritos para esta campanha.</p>
          </Cartao>
        )}
        <p className="mb-3 mt-8 font-semibold">Display de mesa com QR</p>
        <p className="-mt-2 mb-3 text-xs text-cinza">
          Imprima uma vez e deixe na mesa: o display não leva valor nem horário, então não muda quando a campanha muda. A oferta do momento aparece no app depois que o cliente escaneia. O QR é assinado: ninguém consegue montar um QR de outra mesa. Clique para testar o check-in.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 print:grid-cols-2 print:gap-6">
        {qrs.map(({ mesa, url, svg }) => (
          <a key={mesa.id} href={url} target="_blank" className="block break-inside-avoid rounded-xl border border-cinza-linha bg-white p-4 text-center hover:border-tinta print:rounded-none">
            <div className="flex items-center justify-center gap-2">
              <LogoRestaurante tamanho={22} />
              <p className="text-xs font-semibold">{restaurante.nome}</p>
            </div>
            <div className="mx-auto mt-3 w-full max-w-36" dangerouslySetInnerHTML={{ __html: svg }} />
            <p className="mt-3 text-sm font-semibold">Mesa {mesa.numero}</p>
            <p className="mt-1 text-[11px] leading-snug text-cinza">{TEXTO_DISPLAY}</p>
          </a>
        ))}
      </div>
    </>
  );
}

function Texto({ titulo, detalhe, texto }: { titulo: string; detalhe: string; texto: string }) {
  return (
    <Cartao>
      <p className="text-sm font-semibold">{titulo}</p>
      <p className="text-xs text-cinza">
        {detalhe} · {texto.length} caracteres
      </p>
      <p className="mt-3 leading-relaxed">{texto}</p>
    </Cartao>
  );
}

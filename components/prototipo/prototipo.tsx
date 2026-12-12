"use client";
// Protótipo visual da Etapa 9: o celular de um lado, os bastidores do outro.
// O celular só mostra o app. Tudo o que explica o sistema e os atalhos da demo mora no painel.
import { ArrowLeft, ArrowRight, Clock, Compass, RotateCcw, Store, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { PALAVRA_DO_DIA, PEDIDO, TEXTOS_IA } from "./dados";
import { TelaAcompanhamento, TelaCheckin, TelaCupons, TelaRestaurante, TelaSucesso } from "./telas";

type Passo = "acompanhamento" | "restaurante" | "checkin" | "sucesso" | "cupons";

const PASSOS: { id: Passo; numero: string; nome: string; hora: string }[] = [
  { id: "acompanhamento", numero: "7", nome: "Acompanhamento com o convite", hora: "19:58" },
  { id: "restaurante", numero: "8", nome: "Nonna Rosa no Comer Fora", hora: "19:59" },
  { id: "checkin", numero: "9", nome: "Check-in no salão", hora: "19:40" },
  { id: "sucesso", numero: "9", nome: "Recompensa desbloqueada", hora: "19:41" },
  { id: "cupons", numero: "10", nome: "Meus cupons e cartela", hora: "19:41" },
];

// Roteiro guiado (cenário 1): "Faça" e "Repare". O passo vem do estado do protótipo,
// então o guia avança sozinho quando a pessoa age no celular.
const GUIA: { faca: ReactNode; repare: ReactNode }[] = [
  { faca: "Toque no cartão “Pra comer fora”.", repare: "O convite só aparece depois do pedido confirmado, como mais um cartão da tela de acompanhamento." },
  { faca: "Toque em “Salvar benefício”.", repare: "A comparação mostra o que a pessoa leva no salão, sem falar mal do delivery. As ofertas são as do Comer Fora real." },
  { faca: "Aqui nos atalhos, vire o relógio para terça 19:40.", repare: "A cortesia só vale nos horários tranquilos, para não lotar a cozinha no pico." },
  { faca: <>Toque em “Continuar”, digite a palavra do dia (“{PALAVRA_DO_DIA}”) e marque só o primeiro consentimento.</>, repare: "O segundo consentimento é opcional e o benefício não depende dele. Não pedimos CPF." },
  { faca: "Toque em “Ver recompensa”.", repare: "O check-in gerou os cupons e o primeiro selo da cartela." },
  { faca: "Toque em “Usar agora” no cupom do 2 por 1.", repare: "Código de 6 caracteres, válido só hoje. O atendente aplica na conta, sem integração com o caixa." },
  { faca: "Pronto! Recomece ou volte a qualquer tela pela barra acima.", repare: "Na versão ligada ao banco, os outros cenários e o lado do restaurante entram aqui." },
];

function passoDoGuia(passo: Passo, salvo: boolean, codigoVisto: boolean) {
  if (passo === "acompanhamento") return 0;
  if (passo === "restaurante") return salvo ? 2 : 1;
  if (passo === "checkin") return 3;
  if (passo === "sucesso") return 4;
  return codigoVisto ? 6 : 5;
}

type Linha = { etiqueta: string; tom?: "regra" | "ia" | "dado"; texto: ReactNode };

const BASTIDORES: Record<Passo, Linha[]> = {
  acompanhamento: [
    { etiqueta: "Momento", tom: "dado", texto: `Pedido confirmado às ${PEDIDO.confirmadoAs}. O convite só aparece depois disso, e é para outro dia.` },
    {
      etiqueta: "Regra 6.2",
      tom: "regra",
      texto: (
        <>
          Elegível, convite de <b>primeira visita</b>:
          <ul className="mt-1 space-y-0.5">
            <Ok>grupo de teste (sorteio 80/20)</Ok>
            <Ok>4 pedidos em 60 dias (mínimo 2)</Ok>
            <Ok>1,2 km da cantina (máximo 3 km)</Ok>
            <Ok>nunca fez check-in aqui</Ok>
            <Ok>sem convite nos últimos 7 dias</Ok>
            <Ok>horário do convite em 5 dias: terça 19h</Ok>
            <Ok>limite diário: 12 de 40 convites</Ok>
          </ul>
        </>
      ),
    },
    {
      etiqueta: "IA · convite v3",
      tom: "ia",
      texto: `Escreveu título (${TEXTOS_IA.tituloConvite.length} de 40 caracteres) e texto (${TEXTOS_IA.textoConvite.length} de 120). O código conferiu: oferta, prato e dias batem com a campanha.`,
    },
  ],
  restaurante: [
    { etiqueta: "Seção 6.4", tom: "regra", texto: "Comparação pelo que a pessoa leva: delivery de hoje (R$ 64,90 + entrega e serviço) e 2 lasanhas no cardápio do salão. Sem falar mal do delivery." },
    {
      etiqueta: "Trava de margem",
      tom: "regra",
      texto: (
        <>
          Mesa de 2: ticket R$ 180, custo R$ 70, margem mínima 30%.
          <ul className="mt-1 space-y-0.5">
            <Ok>2 por 1 da lasanha: 42%</Ok>
            <Ok>cortesia do tiramisù (custo R$ 6): 58%</Ok>
          </ul>
        </>
      ),
    },
    { etiqueta: "Campanha", tom: "dado", texto: "Ofertas sugeridas pelo copiloto e aprovadas pela Dona Márcia. Bônus só em horário ocioso (ocupação abaixo de 40%)." },
    { etiqueta: "Salvar", tom: "dado", texto: "Guarda o benefício na carteira. Nada é cobrado nem reservado." },
  ],
  checkin: [
    { etiqueta: "Relógio da demo", tom: "dado", texto: "Pulamos para terça, 19:40. Ocupação média nessa hora: 28%. Horário tranquilo, bônus liberado." },
    { etiqueta: "QR fixo", tom: "regra", texto: "O Lucas escaneou o display da mesa 7. QR assinado (HMAC), impresso uma vez, nunca muda." },
    { etiqueta: "Palavra do dia", tom: "regra", texto: <>Hoje é “{PALAVRA_DO_DIA}”. O atendente fala, o cliente digita. Aceita maiúsculas e sem acento.</> },
    { etiqueta: "LGPD 6.7", tom: "regra", texto: "Dois consentimentos separados, nenhum marcado. O benefício não depende do segundo. Sem CPF." },
    { etiqueta: "IA · materiais v4", tom: "ia", texto: `Escreveu o recado (${TEXTOS_IA.recado.length} de 140 caracteres). A Dona Márcia aprovou antes de ir ao ar.` },
  ],
  sucesso: [
    { etiqueta: "Check-in", tom: "dado", texto: "Visita registrada às 19:41, mesa 7, terça. Dois cupons gerados e um selo na cartela." },
    { etiqueta: "Antifraude", tom: "regra", texto: "Aparelho com 1 conta hoje (alerta a partir de 4). Teto diário da cantina: 9 de 30 benefícios." },
  ],
  cupons: [
    { etiqueta: "Seção 6.5", tom: "regra", texto: "Cada benefício vira um cupom com código de 6 caracteres, válido só hoje. Sem integração com o caixa: o atendente confere e aplica na conta." },
    { etiqueta: "Uma vez só", tom: "regra", texto: "O 2 por 1 sai da página da Nonna Rosa para o Lucas. A cortesia volta na próxima terça ou quarta." },
    { etiqueta: "Cartela", tom: "dado", texto: "1 de 5 selos. Se ele sumir por 21 dias, o próximo pedido traz o convite de volta: “faltam 4 selos”." },
    { etiqueta: "Medição", tom: "dado", texto: "Conta como primeira visita do grupo de teste. O painel compara com o controle, que nunca viu o convite." },
  ],
};

function Ok({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-1.5">
      <span className="text-emerald-600">✓</span>
      {children}
    </li>
  );
}

const COR: Record<NonNullable<Linha["tom"]>, string> = {
  regra: "bg-sky-100 text-sky-800",
  ia: "bg-violet-100 text-violet-800",
  dado: "bg-zinc-200 text-zinc-700",
};

export function Prototipo() {
  const [passo, setPasso] = useState<Passo>("acompanhamento");
  const [salvo, setSalvo] = useState(false);
  const [codigoVisto, setCodigoVisto] = useState(false);
  const [guiaAberto, setGuiaAberto] = useState(true);
  const [folhaAberta, setFolhaAberta] = useState(false);
  const indice = PASSOS.findIndex((p) => p.id === passo);
  const atual = PASSOS[indice];

  const ir = (p: Passo) => setPasso(p);
  const recomecar = () => {
    setSalvo(false);
    setCodigoVisto(false);
    setGuiaAberto(true);
    setPasso("acompanhamento");
  };

  const tela = {
    acompanhamento: <TelaAcompanhamento abrirConvite={() => ir("restaurante")} />,
    restaurante: <TelaRestaurante salvo={salvo} salvar={() => setSalvo(true)} voltar={() => ir("acompanhamento")} />,
    checkin: <TelaCheckin key="checkin" concluir={() => ir("sucesso")} />,
    sucesso: <TelaSucesso verRecompensa={() => ir("cupons")} />,
    cupons: <TelaCupons voltar={() => ir("restaurante")} usarCupom={() => setCodigoVisto(true)} />,
  }[passo];

  const painel = (
    <Bastidores
      passo={passo}
      indice={indice}
      salvo={salvo}
      guia={guiaAberto ? passoDoGuia(passo, salvo, codigoVisto) : null}
      alternarGuia={() => setGuiaAberto((g) => !g)}
      ir={ir}
      recomecar={recomecar}
    />
  );

  return (
    <div className="flex min-h-full justify-center gap-8 bg-[#ececec] sm:px-6 sm:py-8">
      <div className="w-full sm:w-auto">
        <div className="sm:rounded-[48px] sm:bg-preto sm:p-2.5 sm:shadow-xl">
          <div className="relative h-[100dvh] w-full overflow-hidden bg-white sm:h-[760px] sm:w-[375px] sm:rounded-[40px]">
            <div
              className={`pointer-events-none absolute inset-x-0 top-0 z-30 hidden h-11 items-center justify-between px-7 text-[13px] font-semibold sm:flex ${
                passo === "checkin" || passo === "sucesso" || passo === "restaurante" ? "text-white" : "text-tinta"
              }`}
            >
              <span>{atual.hora}</span>
              <span className="h-6 w-24 rounded-full bg-preto" />
              <span className="h-2.5 w-4 rounded-sm border border-current" />
            </div>
            <div key={passo} className="sem-barra h-full overflow-y-auto">
              {tela}
            </div>
          </div>
        </div>
      </div>

      <aside className="hidden w-[380px] shrink-0 self-start lg:sticky lg:top-4 lg:block">{painel}</aside>

      {/* No celular de verdade, os bastidores viram um botão flutuante que abre uma folha. */}
      <button
        onClick={() => setFolhaAberta(true)}
        className="fixed bottom-14 right-4 z-40 rounded-full bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg lg:hidden"
      >
        Bastidores
      </button>
      {folhaAberta && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/40 lg:hidden" onClick={() => setFolhaAberta(false)}>
          <div className="max-h-[80dvh] w-full overflow-y-auto rounded-t-2xl bg-[#ececec] p-3" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setFolhaAberta(false)} className="mb-2 ml-auto flex rounded-full bg-white p-1.5" aria-label="Fechar">
              <X size={16} />
            </button>
            {painel}
          </div>
        </div>
      )}
    </div>
  );
}

function Bastidores({
  passo,
  indice,
  salvo,
  guia,
  alternarGuia,
  ir,
  recomecar,
}: {
  passo: Passo;
  indice: number;
  salvo: boolean;
  guia: number | null;
  alternarGuia: () => void;
  ir: (p: Passo) => void;
  recomecar: () => void;
}) {
  const atual = PASSOS[indice];
  const anterior = PASSOS[indice - 1];
  const proximo = PASSOS[indice + 1];
  return (
    <div className="space-y-3 font-sans text-[13px] text-zinc-800">
      {guia === null ? (
        <button onClick={alternarGuia} className="flex w-full items-center gap-2 rounded-xl bg-white p-3 font-semibold">
          <Compass size={15} className="text-amber-600" /> Mostrar o roteiro guiado
        </button>
      ) : (
        <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-700">
              <Compass size={13} /> Roteiro guiado · passo {guia + 1} de {GUIA.length}
            </p>
            <button onClick={alternarGuia} aria-label="Fechar o roteiro" className="text-amber-700">
              <X size={14} />
            </button>
          </div>
          <p className="mt-2 leading-snug">
            <b>Faça:</b> {GUIA[guia].faca}
          </p>
          <p className="mt-1.5 leading-snug text-zinc-600">
            <b className="text-zinc-800">Repare:</b> {GUIA[guia].repare}
          </p>
        </div>
      )}
      <div className="rounded-xl bg-white p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Bastidores</p>
        <p className="mt-1 text-base font-semibold">
          Tela {atual.numero} · {atual.nome}
        </p>
        <div className="mt-3 flex gap-1">
          {PASSOS.map((p, i) => (
            <button
              key={p.id}
              onClick={() => ir(p.id)}
              title={p.nome}
              className={`h-1.5 flex-1 rounded-full ${i <= indice ? "bg-zinc-800" : "bg-zinc-200"}`}
            />
          ))}
        </div>
        <div className="mt-3 flex justify-between">
          <button
            onClick={() => anterior && ir(anterior.id)}
            disabled={!anterior}
            className="flex items-center gap-1 text-zinc-600 disabled:opacity-30"
          >
            <ArrowLeft size={14} /> Anterior
          </button>
          <button
            onClick={() => proximo && ir(proximo.id)}
            disabled={!proximo}
            className="flex items-center gap-1 font-semibold disabled:opacity-30"
          >
            Próxima <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">O que o sistema decidiu</p>
        <ul className="mt-3 space-y-3">
          {BASTIDORES[passo].map((l, i) => (
            <li key={i} className="leading-snug">
              <span className={`mb-1 inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold ${COR[l.tom ?? "dado"]}`}>
                {l.etiqueta}
              </span>
              <div>{l.texto}</div>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl bg-white p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Atalhos da demo</p>
        <div className="mt-3 grid gap-2">
          <Atalho icone={<Clock size={14} />} onClick={() => ir("checkin")}>
            Virar o relógio para terça 19:40 e ir ao salão
          </Atalho>
          <Atalho icone={<Store size={14} />} onClick={() => ir("restaurante")}>
            Abrir a página da Nonna Rosa {salvo && <span className="text-emerald-600">(benefício salvo)</span>}
          </Atalho>
          <Atalho icone={<RotateCcw size={14} />} onClick={recomecar}>
            Recomeçar minha demo
          </Atalho>
        </div>
        <p className="mt-3 text-[11px] text-zinc-500">Protótipo estático da Etapa 9. Ainda não está ligado ao banco.</p>
      </div>
    </div>
  );
}

function Atalho({ icone, children, onClick }: { icone: ReactNode; children: ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-left hover:bg-zinc-50">
      <span className="text-zinc-500">{icone}</span>
      <span>{children}</span>
    </button>
  );
}

"use client";
// Protótipo visual da Etapa 9: o celular de um lado, os bastidores do outro.
// O celular só mostra o app. Tudo o que explica o sistema e os atalhos da demo mora no painel.
import { ArrowLeft, ArrowRight, Clock, Compass, RotateCcw, Store, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { PALAVRA_DO_DIA, PEDIDO, TEXTOS_IA, VISITA } from "./dados";
import { TelaAcompanhamento, TelaBeneficio, TelaCheckin, TelaPerfil, TelaRestaurante, TelaSucesso } from "./telas";

type Passo = "acompanhamento" | "restaurante" | "checkin" | "sucesso" | "beneficio" | "perfil";

const PASSOS: { id: Passo; numero: string; nome: string; hora: string }[] = [
  { id: "acompanhamento", numero: "7", nome: "Acompanhamento com o convite", hora: "19:58" },
  { id: "restaurante", numero: "8", nome: "Nonna Rosa no Comer Fora", hora: "19:59" },
  { id: "checkin", numero: "9", nome: "Check-in no salão", hora: "19:40" },
  { id: "sucesso", numero: "9", nome: "Primeiro selo da cartela", hora: "19:41" },
  { id: "beneficio", numero: "10", nome: "Mostre a tela ao atendente", hora: "19:41" },
  { id: "perfil", numero: "10", nome: "Cartela no perfil", hora: "19:43" },
];

// Roteiro guiado (cenário 1): "Faça" e "Repare". O passo vem do estado do protótipo,
// então o guia avança sozinho quando a pessoa age no celular.
const GUIA: { faca: ReactNode; repare: ReactNode }[] = [
  { faca: "Toque no cartão “Pra comer fora”.", repare: "O convite só aparece depois do pedido confirmado, como mais um cartão da tela de acompanhamento." },
  { faca: "Toque em “Salvar benefício”.", repare: "A comparação mostra o que a pessoa leva no salão, sem falar mal do delivery. As ofertas são as do Comer Fora real." },
  { faca: "Aqui nos atalhos, vire o relógio para terça 19:40.", repare: "A cortesia só vale nos horários tranquilos, para não lotar a cozinha no pico." },
  { faca: <>Toque em “Fazer check-in”, digite a palavra do dia (“{PALAVRA_DO_DIA}”) e marque só o primeiro consentimento.</>, repare: "Ele entrou pelo QR da mesa, que já prova a presença. A cartela aparece antes de tudo: aquisição e fidelidade andam juntas." },
  { faca: "Toque em “Ver benefício”.", repare: "O primeiro selo é o logo da cantina, e a cartela vale por 3 meses." },
  { faca: "Imagine o atendente olhando a tela. Depois, toque em “Ver minha cartela no perfil”.", repare: "Como no app real: sem código e sem CPF. O atendente confere “Check-in realizado”, a data e a hora." },
  { faca: "Pronto! Recomece ou volte a qualquer tela pela barra acima.", repare: "Na página da cantina, o 2 por 1 agora aparece como “Utilizou em 15/12”. Os outros cenários entram na versão ligada ao banco." },
];

function passoDoGuia(passo: Passo, salvo: boolean) {
  if (passo === "acompanhamento") return 0;
  if (passo === "restaurante") return salvo ? 2 : 1;
  if (passo === "checkin") return 3;
  if (passo === "sucesso") return 4;
  if (passo === "beneficio") return 5;
  return 6;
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
    { etiqueta: "QR fixo", tom: "regra", texto: "O Lucas escaneou o display da mesa 7. QR assinado (HMAC), impresso uma vez, nunca muda. Pelo QR a presença já está provada; pelo botão “Check-in” da página, o app conferiria o GPS." },
    { etiqueta: "Palavra do dia", tom: "regra", texto: <>Hoje é “{PALAVRA_DO_DIA}”. O atendente fala, o cliente digita. Aceita maiúsculas e sem acento. Adesão opcional, ligada na Nonna Rosa.</> },
    { etiqueta: "LGPD 6.7", tom: "regra", texto: "Dois consentimentos separados, nenhum marcado; o benefício não depende do segundo. É uma melhoria nossa: o fluxo real não mostra consentimento. Sem CPF, como no app real para restaurante independente." },
  ],
  sucesso: [
    { etiqueta: "Check-in", tom: "dado", texto: `Visita registrada: mesa 7, ${VISITA.dataLonga}, ${VISITA.hora}. Horário tranquilo (ocupação média 28%), então o bônus vale.` },
    { etiqueta: "Cartela", tom: "regra", texto: `1 selo (um por check-in, no máximo um por dia). Cartela de 5, válida até ${VISITA.cartelaValidaAte}.` },
    { etiqueta: "Antifraude", tom: "regra", texto: "Aparelho com 1 conta hoje (alerta a partir de 4). Teto diário da cantina: 9 de 30 benefícios." },
  ],
  beneficio: [
    { etiqueta: "Seção 6.5", tom: "regra", texto: "Restaurante independente: o benefício é mostrado ao atendente, sem código. Ele confere “Check-in realizado”, a data e a hora, e aplica na conta. Sem integração com o caixa." },
    { etiqueta: "Uso registrado", tom: "dado", texto: "Gravamos o uso do 2 por 1 e da cortesia. O 2 por 1 vale uma vez por cliente: na página da cantina ele vira “Utilizou em 15/12”." },
    { etiqueta: "IA · materiais v4", tom: "ia", texto: `Escreveu o recado (${TEXTOS_IA.recado.length} de 140 caracteres). A Dona Márcia aprovou antes de ir ao ar.` },
  ],
  perfil: [
    { etiqueta: "Cartela", tom: "dado", texto: "1 de 5 selos. Se ele sumir por 21 dias, o próximo pedido de delivery traz o convite de volta: “faltam 4 selos”." },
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
  const [usado, setUsado] = useState(false);
  const [guiaAberto, setGuiaAberto] = useState(true);
  const [folhaAberta, setFolhaAberta] = useState(false);
  const indice = PASSOS.findIndex((p) => p.id === passo);
  const atual = PASSOS[indice];

  const ir = (p: Passo) => setPasso(p);
  const recomecar = () => {
    setSalvo(false);
    setUsado(false);
    setGuiaAberto(true);
    setPasso("acompanhamento");
  };

  const tela = {
    acompanhamento: <TelaAcompanhamento abrirConvite={() => ir("restaurante")} />,
    restaurante: <TelaRestaurante salvo={salvo} usado={usado} salvar={() => setSalvo(true)} voltar={() => ir("acompanhamento")} />,
    checkin: (
      <TelaCheckin
        key="checkin"
        concluir={() => {
          setUsado(true);
          ir("sucesso");
        }}
      />
    ),
    sucesso: <TelaSucesso verBeneficio={() => ir("beneficio")} />,
    beneficio: <TelaBeneficio verPerfil={() => ir("perfil")} />,
    perfil: <TelaPerfil voltar={() => ir("beneficio")} />,
  }[passo];

  const painel = (
    <Bastidores
      passo={passo}
      indice={indice}
      salvo={salvo}
      guia={guiaAberto ? passoDoGuia(passo, salvo) : null}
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
                passo === "checkin" || passo === "sucesso" || passo === "beneficio" || passo === "restaurante" ? "text-white" : "text-tinta"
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

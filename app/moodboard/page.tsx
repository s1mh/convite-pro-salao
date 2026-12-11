import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ConviteA, CopilotoA, DetalheA } from "@/components/moodboard/a-nativo";
import { ConviteB, CopilotoB, DetalheB } from "@/components/moodboard/b-comparador";
import { ConviteC, CopilotoC, DetalheC } from "@/components/moodboard/c-missao";
import { ConviteD, CopilotoD, DetalheD } from "@/components/moodboard/d-horario";
import { ConviteE, CopilotoE, DetalheE } from "@/components/moodboard/e-mistura";
import { Nota } from "@/components/moodboard/comum";

export const metadata: Metadata = { title: "Moodboard · Convite pro Salão" };

const prototipos = [
  {
    letra: "E",
    nome: "Mistura escolhida",
    escolhida: true,
    ideia:
      "Convite da A (parece nativo), detalhe com os recibos da B e a escolha de dia da D, copiloto da B dentro do portal da A, com o diagnóstico da IA à vista.",
    telas: [<ConviteE key="1" />, <DetalheE key="2" />, <CopilotoE key="3" />],
    fortes:
      "Junta o que cada direção tinha de melhor: o convite não atrapalha o acompanhamento do pedido, o detalhe prova a economia com a conta do pedido de hoje e já resolve o quando, e o copiloto mostra que o desconto passa por uma trava de margem calculada pelo código, não pela IA.",
    riscos:
      "O detalhe concentra muita coisa numa tela só (conta, dias, horários e regras), o que pode cansar no celular, e a comparação com o delivery ainda pode soar como se o app desvalorizasse o pedido de hoje.",
  },
  {
    letra: "A",
    nome: "Nativo iFood",
    ideia: "Parece uma funcionalidade que já existe no app: cartões brancos, selo “Só no Comer Fora”, botão preto do Comer Fora.",
    telas: [<ConviteA key="1" />, <DetalheA key="2" />, <CopilotoA key="3" />],
    fortes:
      "Parece uma função que já existe no app, então quem testa entende na hora e o caminho até “Quero ir” é curto.",
    riscos:
      "Por ser discreto, o cartão pode passar despercebido entre os outros do pós-pedido, e a economia fica escondida no detalhe.",
  },
  {
    letra: "B",
    nome: "Comparador de economia",
    ideia: "O centro de tudo é a conta: quanto o pedido de hoje custou no delivery e quanto sairia no salão.",
    telas: [<ConviteB key="1" />, <DetalheB key="2" />, <CopilotoB key="3" />],
    fortes:
      "Ataca direto a dor do cliente (o delivery parece sempre mais vantajoso) com a conta do pedido que ele acabou de fazer, e o copiloto mostra a trava de margem em reais, do jeito que a dona do restaurante pensa.",
    riscos:
      "Comparar com o delivery dentro da tela do delivery pode soar como se o app desvalorizasse o pedido de hoje, e a economia muda se o cliente pedir outras coisas no salão.",
  },
  {
    letra: "C",
    nome: "Missão e conquista",
    ideia: "O convite vira uma missão com etapas (aceitar, 1ª visita, 2ª visita), selos e recompensa, no clima escuro do check-in.",
    telas: [<ConviteC key="1" />, <DetalheC key="2" />, <CopilotoC key="3" />],
    fortes:
      "Dá um motivo para voltar (a segunda visita é a métrica de retorno) e combina com o clima de celebração do check-in que já existe no app.",
    riscos:
      "O selo da 2ª visita e o “Parceiro do Bairro” seriam regras novas, fora do plano, e o jogo pode distrair do valor em reais e parecer pouco sério para o restaurante.",
  },
  {
    letra: "D",
    nome: "Horário e mapa",
    ideia: "O destaque é quando e onde: os dias que valem, a lotação por hora e a distância de casa até o salão.",
    telas: [<ConviteD key="1" />, <DetalheD key="2" />, <CopilotoD key="3" />],
    fortes:
      "Deixa claro o quando e o onde, que é a base da regra de horário ocioso, e o mapa de clientes próximos mostra ao restaurante o tamanho da oportunidade.",
    riscos:
      "Mostrar a lotação ao cliente expõe que o salão vive vazio, o que pode afastar (“se está vazio, não deve ser bom”), e a economia em reais fica em segundo plano.",
  },
];

const rotulos = ["1. Convite no pedido confirmado", "2. Detalhe do convite", "3. Copiloto do restaurante"];

function Coluna({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div className="flex shrink-0 flex-col gap-3">
      <p className="text-sm font-medium text-cinza">{rotulo}</p>
      {children}
    </div>
  );
}

export default function Moodboard() {
  return (
    <main className="bg-[#fafafa] pb-16">
      <header className="mx-auto max-w-5xl px-6 pb-6 pt-12">
        <p className="text-sm font-medium text-vermelho">Etapa 1 · Moodboard</p>
        <h1 className="mt-1 text-3xl font-semibold">Direções visuais do Convite pro Salão</h1>
        <p className="mt-3 max-w-3xl text-cinza">
          As quatro direções (A a D) e a mistura escolhida (E) mostram as mesmas três telas, com os mesmos dados fictícios: o Lucas pediu uma pizza da Pizzaria Forno da Vila
          e recebe um convite para comer no salão na terça ou quarta, das 18h às 20h, com R$ 15 de desconto. As telas são estáticas.
        </p>
        <nav className="mt-5 flex flex-wrap gap-2">
          {prototipos.map((p) => (
            <a key={p.letra} href={`#${p.letra}`} className="rounded-full border border-cinza-linha bg-white px-4 py-1.5 text-sm">
              {p.letra} · {p.nome}
            </a>
          ))}
        </nav>
      </header>

      {prototipos.map((p) => (
        <section key={p.letra} id={p.letra} className="border-t border-cinza-linha py-10">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="text-2xl font-semibold">
              <span className="mr-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-preto text-lg text-white">{p.letra}</span>
              {p.nome}
              {"escolhida" in p && p.escolhida && (
                <span className="ml-3 rounded-full bg-verde-claro px-3 py-1 align-middle text-sm font-semibold text-verde">Direção escolhida</span>
              )}
            </h2>
            <p className="mt-2 text-cinza">{p.ideia}</p>
          </div>
          <div className="mt-6 overflow-x-auto px-6 pb-4">
            <div className="mx-auto flex w-max gap-8">
              {p.telas.map((tela, i) => (
                <Coluna key={i} rotulo={rotulos[i]}>
                  {tela}
                </Coluna>
              ))}
            </div>
          </div>
          <div className="mx-auto mt-4 max-w-5xl px-6">
            <Nota fortes={p.fortes} riscos={p.riscos} />
          </div>
        </section>
      ))}
    </main>
  );
}

import { ArrowRight, Clock, Monitor, Smartphone } from "lucide-react";
import Link from "next/link";
import { escolherCenario } from "@/app/app/acoes";
import { LISTA_CENARIOS } from "@/lib/demo/cenarios";

// Início (seção 9): o produto em 2 frases e três trilhas, cada uma com o tempo estimado.
export default function Inicio() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-12 sm:py-16">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-vermelho">iFood pra Comer Fora · protótipo</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Convite pro Salão</h1>
        <p className="mt-3 text-lg leading-relaxed text-cinza">
          Quem pede delivery de um restaurante toda semana e mora perto recebe, depois do pedido, um convite para conhecer o salão, com as ofertas reais do Comer Fora e no horário
          em que sobra mesa. O restaurante monta a campanha com um copiloto de IA, dentro da margem, e mede as visitas a mais contra um grupo de controle.
        </p>
      </header>

      <section className="grid gap-4 rounded-2xl bg-cinza-claro p-5 text-sm leading-relaxed sm:grid-cols-3">
        <p>
          <b className="block">Para quem</b>
          Quem pede delivery de um restaurante com salão, mora perto e nunca foi lá. E o restaurante que tem mesa sobrando em alguns horários.
        </p>
        <p>
          <b className="block">O que faz</b>
          Depois do pedido, convida para o salão com as ofertas que o Comer Fora já tem, só nos horários vazios.
        </p>
        <p>
          <b className="block">O número que prova</b>
          Visitas a mais: quantos clientes com convite foram ao salão, comparados a clientes parecidos que, por sorteio, não receberam o convite.
        </p>
      </section>

      <section className="grid gap-3">
        <form action={escolherCenario}>
          <input type="hidden" name="cenario" value="lucas" />
          <button type="submit" className={classeTrilha(true)}>
            <Trilha
              icone={<Smartphone size={20} />}
              titulo="Ver o produto em 3 minutos"
              tempo="3 min"
              texto="Lucas pede a lasanha de sempre, recebe o convite no acompanhamento, salva o 2 por 1, faz check-in no salão e ganha o primeiro selo. Um roteiro guia cada passo."
              principal
            />
          </button>
        </form>
        <Link href="/restaurante" className={classeTrilha(false)}>
          <Trilha
            icone={<Monitor size={20} />}
            titulo="Lado do restaurante em 2 minutos"
            tempo="2 min"
            texto="A Dona Márcia vê os horários vazios do salão, pede ao copiloto uma campanha, confere a trava de margem, aprova e recebe os materiais. Depois, os resultados."
          />
        </Link>
      </section>

      <section>
        <p className="font-semibold">Explorar cenários</p>
        <p className="text-sm text-cinza">Cada cenário prova uma regra. Você recebe a sua própria cópia de cada cliente, então dá para testar à vontade.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {LISTA_CENARIOS.map((c) => (
            <form key={c.id} action={escolherCenario}>
              <input type="hidden" name="cenario" value={c.id} />
              <button className="flex h-full w-full items-start gap-3 rounded-xl border border-cinza-linha p-4 text-left hover:border-tinta">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-cinza-claro text-sm font-semibold">{c.numero}</span>
                <span>
                  <span className="block font-medium">
                    {c.nome} · {c.cliente}
                  </span>
                  <span className="block text-sm text-cinza">{c.prova}</span>
                </span>
              </button>
            </form>
          ))}
        </div>
      </section>

      <p className="text-sm text-cinza">
        Como ler a tela: dentro do celular, só o que o app mostraria. Ao lado, o painel <b className="text-tinta">Bastidores</b> mostra o que o sistema decidiu e por quê, com o
        roteiro, o relógio da demo e os botões para testar falhas.
      </p>
    </main>
  );
}

const classeTrilha = (principal: boolean) =>
  `group flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition ${principal ? "border-vermelho bg-vermelho-claro/40 hover:bg-vermelho-claro" : "border-cinza-linha hover:border-tinta"}`;

function Trilha({ icone, titulo, tempo, texto, principal = false }: { icone: React.ReactNode; titulo: string; tempo: string; texto: string; principal?: boolean }) {
  return (
    <>
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${principal ? "bg-vermelho text-white" : "bg-cinza-claro"}`}>{icone}</span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-lg font-semibold">{titulo}</span>
          <span className="flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs text-cinza">
            <Clock size={12} /> {tempo}
          </span>
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-cinza">{texto}</span>
      </span>
      <ArrowRight size={18} className="mt-1 shrink-0 text-cinza transition group-hover:translate-x-0.5" />
    </>
  );
}

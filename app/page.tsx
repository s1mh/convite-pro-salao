import Link from "next/link";

// Início (seção 9): explica o produto em 2 frases e leva para cada lado da demo.
export default function Inicio() {
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-5 px-6 py-12 sm:py-20">
      <p className="text-sm font-semibold uppercase tracking-wide text-vermelho">iFood Comer Fora · protótipo</p>
      <h1 className="text-3xl font-semibold">Convite pro Salão</h1>
      <p className="text-cinza">
        Quem pede delivery de um restaurante toda semana e mora perto recebe um convite para conhecer o salão, no
        horário em que ele tem mesa sobrando. O restaurante cria a campanha com um copiloto de IA, dentro da margem
        dele, e acompanha quantas visitas novas o convite gerou.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Link href="/cliente" className="rounded-lg bg-vermelho px-5 py-3 text-center font-medium text-white">
          Sou cliente
        </Link>
        <Link href="/restaurante" className="rounded-lg border border-tinta px-5 py-3 text-center font-medium">
          Sou restaurante
        </Link>
        <Link href="/demo" className="rounded-lg bg-cinza-claro px-5 py-3 text-center font-medium">
          Modo demo
        </Link>
      </div>
      <section className="rounded-xl border border-cinza-linha p-5 text-sm">
        <p className="font-semibold">Como testar em 5 minutos</p>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-cinza">
          <li>
            <b className="text-tinta">Sou restaurante:</b> veja o mapa de calor do salão, peça a análise ao copiloto de IA, ajuste e aprove a campanha.
          </li>
          <li>
            <b className="text-tinta">Sou cliente:</b> faça o pedido do Lucas, veja o convite no acompanhamento, compare delivery e salão e toque em &quot;Quero ir&quot;.
          </li>
          <li>
            No convite salvo, use <b className="text-tinta">&quot;Demo: ir ao salão&quot;</b>: o relógio vai para o próximo horário tranquilo e abre o QR da mesa para o check-in.
          </li>
          <li>
            <b className="text-tinta">Modo demo:</b> veja 4 semanas simuladas, com o grupo que recebeu o convite comparado ao grupo de controle.
          </li>
        </ol>
        <p className="mt-3 text-xs text-cinza">Cada visitante tem o seu próprio Lucas, então dá para testar à vontade.</p>
      </section>
      <Link href="/moodboard" className="text-xs text-cinza underline">
        Ver o moodboard das direções visuais
      </Link>
    </main>
  );
}

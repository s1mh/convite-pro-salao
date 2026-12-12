import Link from "next/link";

// Início (seção 9): explica o produto em 2 frases e leva para cada lado da demo.
export default function Inicio() {
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-5 px-6 py-20">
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
        <span className="rounded-lg bg-cinza-claro px-5 py-3 text-center font-medium text-cinza" title="Etapa 5">
          Sou restaurante (em breve)
        </span>
        <span className="rounded-lg bg-cinza-claro px-5 py-3 text-center font-medium text-cinza" title="Etapa 6">
          Modo demo (em breve)
        </span>
      </div>
      <Link href="/moodboard" className="text-sm text-cinza underline">
        Ver moodboard
      </Link>
    </main>
  );
}

import Link from "next/link";

// Página provisória. A tela de início de verdade (seção 9) vem nas próximas etapas.
export default function Inicio() {
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 px-6 py-20">
      <h1 className="text-3xl font-semibold">Convite pro Salão</h1>
      <p className="text-cinza">
        Convida quem pede delivery de um restaurante e mora perto a conhecer o salão, no horário em que ele tem mesa
        sobrando. O restaurante escolhe o desconto com ajuda de um copiloto de IA e acompanha o resultado.
      </p>
      <Link href="/moodboard" className="w-fit rounded-lg bg-preto px-5 py-3 font-medium text-white">
        Ver moodboard
      </Link>
    </main>
  );
}

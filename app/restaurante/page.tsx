import Link from "next/link";

// O lado do restaurante está sendo refeito para a v2 (Etapa 13). As telas da v1
// ficam guardadas em app/_restaurante_v1 (pasta privada, fora das rotas).
export default function RestauranteEmObra() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-3 px-6 py-20 text-center">
      <p className="text-lg font-semibold">Lado do restaurante em reconstrução</p>
      <p className="text-sm text-cinza">O copiloto, os materiais e os resultados voltam na próxima etapa.</p>
      <Link href="/app" className="mt-2 text-sm font-semibold text-vermelho">
        Ver o lado do cliente
      </Link>
    </main>
  );
}

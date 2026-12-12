// Meus convites: lista com validade e status.
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Palco } from "@/components/app/moldura";
import { Cabecalho, Carregando, Foto } from "@/components/app/pecas";
import { dataCurta, faixaHoras, listaDias, reais } from "@/lib/formato";
import { buscarCampanha, buscarRestaurante, convitesDoCliente, type Convite } from "@/lib/servidor/dados";
import { clienteDemo } from "@/lib/servidor/visitante";
import { agora } from "@/lib/servidor/relogio";

export default function Page() {
  return (
    <Suspense fallback={<Carregando />}>
      <Lista />
    </Suspense>
  );
}

function estado(c: Convite, momento: Date) {
  if (c.status === "usado") return { texto: "Usado", cor: "bg-cinza-claro text-cinza" };
  if (c.status === "recusado") return { texto: "Indisponível", cor: "bg-cinza-claro text-cinza" };
  if (c.status === "expirado" || new Date(c.expira_em) <= momento) return { texto: "Vencido", cor: "bg-cinza-claro text-cinza" };
  if (c.status === "aceito") return { texto: "Salvo", cor: "bg-verde-claro text-verde" };
  return { texto: "Disponível", cor: "bg-vermelho-claro text-vermelho" };
}

async function Lista() {
  const momento = await agora();
  const convites = await convitesDoCliente(await clienteDemo());
  const campanhas = new Map(
    (await Promise.all([...new Set(convites.map((c) => c.campaign_id))].map(buscarCampanha))).filter((c) => !!c).map((c) => [c!.id, c!]),
  );
  const restaurantes = new Map(
    (await Promise.all([...new Set([...campanhas.values()].map((c) => c.restaurant_id))].map(buscarRestaurante))).filter((r) => !!r).map((r) => [r!.id, r!]),
  );

  return (
    <Palco>
      <Cabecalho titulo="Meus convites" />
      <div className="space-y-3 px-4 pb-10 pt-4">
        {convites.length === 0 && (
          <div className="pt-10 text-center text-sm text-cinza">
            <p>Você ainda não tem convites.</p>
            <Link href="/cliente" className="mt-2 inline-block font-medium text-vermelho">
              Fazer um pedido
            </Link>
          </div>
        )}
        {convites.map((c) => {
          const campanha = campanhas.get(c.campaign_id);
          const restaurante = campanha && restaurantes.get(campanha.restaurant_id);
          if (!campanha || !restaurante) return null;
          const e = estado(c, momento);
          return (
            <Link key={c.id} href={`/cliente/convite/${c.id}`} className="flex items-center gap-3 rounded-2xl border border-cinza-linha p-3">
              <Foto className="h-14 w-14 shrink-0 rounded-lg" largura={56} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold">{restaurante.nome}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${e.cor}`}>{e.texto}</span>
                </div>
                <p className="text-[13px]">{reais(campanha.desconto_reais)} de desconto no salão</p>
                <p className="text-[11px] text-cinza">
                  {listaDias(campanha.dias)}, {faixaHoras(campanha.hora_inicio, campanha.hora_fim)} · até {dataCurta(c.expira_em)}
                </p>
              </div>
              <ChevronRight size={16} className="shrink-0 text-cinza" />
            </Link>
          );
        })}
      </div>
    </Palco>
  );
}

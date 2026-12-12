// Tela 10, perfil: visitas, "O que te espera" (benefícios salvos) e "Seus restaurantes" com a cartela.
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Palco } from "@/components/cliente/palco";
import { Foto, Logo } from "@/components/cliente/pecas";
import { dataCurta, siglaDia } from "@/lib/formato";
import { buscarCardapio, buscarCliente, buscarRestaurante, campanhaAtiva, cartelaAberta, checkinsDoCliente, convitesDoCliente, RESTAURANTE_DEMO, visitanteDoCliente } from "@/lib/servidor/dados";
import { agora } from "@/lib/servidor/relogio";
import { clienteDemo } from "@/lib/servidor/visitante";

// Tela do celular: lê cookies e o banco a cada pedido. A navegação espera a próxima tela
// pronta, como num app, em vez de piscar "Carregando...".
export const instant = false;

export default async function Perfil() {
  const id = await clienteDemo();
  const [cliente, checkins, convites, momento] = await Promise.all([buscarCliente(id), checkinsDoCliente(id), convitesDoCliente(id), agora()]);
  if (!cliente) throw new Error("Cliente não encontrado.");
  const ids = [...new Set([RESTAURANTE_DEMO, ...checkins.map((c) => c.restaurant_id)])];
  const lojas = await Promise.all(
    ids.map(async (r) => {
      const [restaurante, cartela, campanha, cardapio] = await Promise.all([buscarRestaurante(r), cartelaAberta(id, r), campanhaAtiva(r, visitanteDoCliente(id)), buscarCardapio(r)]);
      const ultima = checkins.find((c) => c.restaurant_id === r);
      return { restaurante, cartela, campanha, cardapio, ultima };
    }),
  );
  const espera = convites.filter((c) => c.status === "salvo" && new Date(c.expira_em) > momento);
  const visitados = lojas.filter((l) => l.restaurante && (l.ultima || l.cartela));

  return (
    <Palco
      etapa="perfil"
      tela={{ numero: "10", nome: "Perfil" }}
      decisoes={[
        { etiqueta: "Cartela", tom: "dado", texto: "Se a pessoa sumir por 21 dias com a cartela incompleta, o próximo pedido de delivery traz o convite de volta (“faltam N selos”)." },
        { etiqueta: "Medição", tom: "dado", texto: "Cada primeira visita do grupo de teste entra na métrica principal. O painel compara com o controle, que nunca viu o convite." },
      ]}
    >
      <div className="min-h-full bg-white pb-8">
        <div className="flex items-center justify-between px-4 pt-4 sm:pt-12">
          <Link href={`/app/comer-fora/${RESTAURANTE_DEMO}`} aria-label="Voltar">
            <ChevronLeft size={22} />
          </Link>
        </div>
        <div className="px-4 text-center">
          <p className="text-2xl font-bold">Olá, {cliente.primeiro_nome}</p>
          <p className="mt-1 text-[13px] font-semibold text-vermelho">Explorar restaurantes ›</p>
          <p className="text-xs text-cinza">Acompanhe sua jornada gastronômica</p>
          <div className="mt-5 grid grid-cols-3">
            {[
              [String(checkins.length), "Visitas"],
              ["0", "Reservas"],
              ["0", "Avaliações"],
            ].map(([n, r]) => (
              <div key={r}>
                <p className="text-lg font-semibold">{n}</p>
                <p className="text-xs text-cinza">{r}</p>
              </div>
            ))}
          </div>
        </div>

        {espera.length > 0 && (
          <>
            <p className="mx-4 mt-7 text-[17px] font-bold">O que te espera</p>
            {espera.map((c) => {
              const l = lojas.find((x) => x.campanha?.id === c.campaign_id);
              const bonus = l?.cardapio.find((i) => i.id === (c.tipo === "primeira_visita" ? l.campanha?.item_2por1 : l.campanha?.bonus_item));
              return (
                <div key={c.id} className="mx-4 mt-2 flex gap-3 rounded-lg border border-cinza-linha p-2.5">
                  <Foto src={bonus?.foto ?? null} largura={56} className="h-14 w-14 shrink-0 rounded-md" />
                  <div className="text-xs leading-snug">
                    <p className="text-[11px] text-cinza">{l?.restaurante?.nome}</p>
                    <p className="text-[13px] font-semibold">{c.titulo}</p>
                    <p className="text-cinza">
                      {l?.campanha?.dias.map(siglaDia).join(" e ")}, {l?.campanha?.hora_inicio}h-{l?.campanha?.hora_fim}h · até {dataCurta(c.expira_em)}
                    </p>
                  </div>
                </div>
              );
            })}
          </>
        )}

        <p className="mx-4 mt-7 text-[17px] font-bold">Seus restaurantes</p>
        {visitados.length === 0 && <p className="mx-4 mt-2 text-[13px] text-cinza">Faça seu primeiro check-in pra começar uma cartela.</p>}
        {visitados.map(({ restaurante: r, cartela, campanha, ultima }) => {
          const total = cartela?.selos_necessarios ?? campanha?.selos_cartela ?? 5;
          const selos = cartela?.selos ?? 0;
          return (
            <div key={r!.id} className="mx-4 mt-2 rounded-lg border border-cinza-linha p-3">
              <div className="flex items-center gap-3">
                <Logo sigla={r!.logo_sigla} cor={r!.logo_cor} tamanho={40} />
                <div className="text-[13px] leading-tight">
                  <p className="font-semibold">{r!.nome}</p>
                  {ultima && <p className="text-xs text-cinza">Última visita em {dataCurta(ultima.criado_em)}</p>}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-cinza-linha pt-2.5 text-xs">
                <span className="flex items-center gap-1.5 text-cinza">
                  {selos} de {total} selos
                  <span className="flex gap-0.5">
                    {Array.from({ length: total }).map((_, i) => (
                      <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < selos ? "bg-verde-icone" : "bg-cinza-linha"}`} />
                    ))}
                  </span>
                </span>
                <span className="flex items-center font-semibold">
                  Avalie sua visita <ChevronRight size={14} />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Palco>
  );
}

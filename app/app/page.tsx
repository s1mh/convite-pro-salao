// Tela 1: início do app de delivery. Endereço fictício, atalhos, banner e "Últimas lojas".
import { Bell, ChevronDown, Coffee, Fish, IceCreamCone, Pizza, Salad, Sandwich, Search, Soup, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { Palco } from "@/components/cliente/palco";
import { Foto, FOTOS, Logo } from "@/components/cliente/pecas";
import { buscarCliente, listarRestaurantes, RESTAURANTE_DEMO, ultimasLojas } from "@/lib/servidor/dados";
import { clienteDemo } from "@/lib/servidor/visitante";

// Tela do celular: lê cookies e o banco a cada pedido. A navegação espera a próxima tela
// pronta, como num app, em vez de piscar "Carregando...".
export const instant = false;

const ATALHOS = [
  { nome: "Restaurantes", icone: UtensilsCrossed },
  { nome: "Pizza", icone: Pizza },
  { nome: "Lanches", icone: Sandwich },
  { nome: "Japonesa", icone: Fish },
  { nome: "Saudável", icone: Salad },
  { nome: "Brasileira", icone: Soup },
  { nome: "Doces", icone: IceCreamCone },
  { nome: "Café", icone: Coffee },
];

export default async function Inicio() {
  const id = await clienteDemo();
  const [cliente, restaurantes, ultimas] = await Promise.all([buscarCliente(id), listarRestaurantes(), ultimasLojas(id)]);
  if (!cliente) throw new Error("Cliente da demo não encontrado. Os dados de exemplo precisam ser recriados.");
  // A Nonna Rosa sempre aparece primeiro: é a loja do pedido de sempre nos cenários.
  const ordem = [RESTAURANTE_DEMO, ...ultimas.filter((r) => r !== RESTAURANTE_DEMO)];
  const lojas = ordem.map((r) => restaurantes.find((x) => x.id === r)).filter((r) => !!r).slice(0, 6);

  return (
    <Palco
      etapa="inicio"
      tela={{ numero: "1", nome: "Início do app" }}
      decisoes={[
        { etiqueta: "Cliente", tom: "dado", texto: `${cliente.primeiro_nome}, cliente fictício, no grupo de ${cliente.grupo}. Um sorteio separa os clientes: 8 em cada 10 ficam no grupo de teste e podem receber o convite; 2 em cada 10 ficam no grupo de controle e não recebem, para servir de comparação.` },
        { etiqueta: "Fluxo", tom: "dado", texto: "As telas 1 a 6 são o delivery de sempre, com tudo já escolhido para ir rápido. O convite só aparece depois do pedido confirmado." },
      ]}
    >
      <div className="min-h-full bg-white pb-6">
        <div className="px-4 pt-4 sm:pt-12">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1 text-[13px] font-semibold">
              {cliente.endereco.split(" · ")[0]} <ChevronDown size={14} className="text-vermelho" />
            </p>
            <Bell size={18} />
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-cinza-claro px-3 py-2.5 text-sm text-cinza">
            <Search size={16} className="text-vermelho" /> Busque por item ou loja
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-y-3 px-4">
          {ATALHOS.map(({ nome, icone: Icone }) => (
            <div key={nome} className="flex flex-col items-center gap-1">
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-cinza-claro">
                <Icone size={24} className="text-tinta" strokeWidth={1.6} />
              </span>
              <span className="text-[11px]">{nome}</span>
            </div>
          ))}
        </div>

        <div className="mx-4 mt-5 overflow-hidden rounded-xl">
          <div className="relative">
            <Foto src={FOTOS.lasanhaTravessa} largura={340} className="h-[140px]" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
            <div className="absolute bottom-3 left-3 text-white">
              <p className="text-lg font-bold leading-tight">Massa fresca</p>
              <p className="text-xs">pra hoje à noite</p>
            </div>
          </div>
        </div>

        <p className="mt-6 px-4 text-[17px] font-bold">Últimas lojas</p>
        <div className="sem-barra mt-3 flex gap-3 overflow-x-auto px-4">
          {lojas.map((r) => (
            <Link key={r.id} href={`/app/loja/${r.id}`} className="w-[88px] shrink-0 text-center">
              <span className="mx-auto block w-fit">
                <Logo sigla={r.logo_sigla} cor={r.logo_cor} tamanho={64} />
              </span>
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-tight">{r.nome}</p>
              <p className="text-[11px] text-cinza">{r.tempo_entrega}</p>
            </Link>
          ))}
        </div>

        <p className="mt-6 px-4 text-[17px] font-bold">Lojas</p>
        <div className="mt-2 divide-y divide-cinza-linha px-4">
          {restaurantes.slice(0, 6).map((r) => (
            <Link key={r.id} href={`/app/loja/${r.id}`} className="flex items-center gap-3 py-3">
              <Logo sigla={r.logo_sigla} cor={r.logo_cor} tamanho={48} />
              <div className="text-[13px] leading-snug">
                <p className="font-semibold">{r.nome}</p>
                <p className="text-cinza">
                  <span className="text-amarelo">★</span> {r.nota.toLocaleString("pt-BR")} · {r.categoria}
                </p>
                <p className="text-cinza">
                  {r.tempo_entrega} · {r.taxa_entrega.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </Palco>
  );
}

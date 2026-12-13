// Tela 10: "Mostre a tela ao atendente". Restaurante independente: sem código e sem CPF.
// O atendente confere "Check-in realizado", a data e a hora, e aplica na conta.
import { Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Palco } from "@/components/cliente/palco";
import { EtiquetaVerde, Fechar, Foto, FundoEscuro, Logo, Pilula } from "@/components/cliente/pecas";
import { dataCurta, horaMinuto, siglaDia } from "@/lib/formato";
import { recadoPadrao } from "@/lib/textos/recado";
import { lerVisita } from "@/lib/servidor/visita";
import { clienteDemo } from "@/lib/servidor/visitante";

// Tela do celular: lê cookies e o banco a cada pedido. A navegação espera a próxima tela
// pronta, como num app, em vez de piscar "Carregando...".
export const instant = false;

const TITULO = { dois_por_um: "2 por 1", cortesia: "Cortesia", premio: "Recompensa da cartela" };

export default async function Atendente({ params }: PageProps<"/app/visita/[id]/atendente">) {
  const { id } = await params;
  const v = await lerVisita(id, await clienteDemo());
  if (!v || !v.usos.length) notFound();
  const { checkin, restaurante, usos, campanha } = v;
  const item = (i: string) => v.cardapio.find((x) => x.id === i);
  const ordem = ["dois_por_um", "premio", "cortesia"] as const;
  const lista = [...usos].sort((a, b) => ordem.indexOf(a.tipo) - ordem.indexOf(b.tipo));
  const principal = lista[0];
  const foto = item(principal.menu_item_id)?.foto ?? null;
  const recado = campanha?.materiais?.recado ?? recadoPadrao(restaurante.nome);

  return (
    <Palco
      etapa="beneficio"
      tela={{ numero: "10", nome: "Mostre a tela ao atendente" }}
      decisoes={[
        { etiqueta: "Mostre a tela", tom: "regra", texto: "Como no app real, em restaurante independente: o cliente mostra a tela, sem código. O garçom confere “Check-in realizado”, a data e a hora (como orienta o iFood) e aplica na conta. Não precisa ligar nada ao caixa." },
        {
          etiqueta: "Uso registrado",
          tom: "dado",
          texto: `Guardado no banco de dados: ${lista.map((u) => TITULO[u.tipo]).join(", ")}. O 2 por 1 vale uma vez por cliente; a cortesia, uma vez por dia; o prêmio, uma vez por cartela completa.`,
        },
        {
          etiqueta: "Recado",
          tom: campanha?.materiais?.recado ? "ia" : "dado",
          texto: campanha?.materiais?.recado ? "Escrito pela IA e aprovado pela Dona Márcia." : "Texto padrão: o restaurante ainda não aprovou um recado escrito pela IA.",
        },
      ]}
      escuro
    >
      <FundoEscuro foto={restaurante.foto_capa}>
        <div className="flex min-h-[760px] flex-col items-center px-5 pb-8 pt-4 sm:pt-12">
          <Fechar href={`/app/comer-fora/${restaurante.id}`} />
          <p className="mt-2 text-xs text-white/70">Benefícios pra você</p>
          <p className="mt-1 text-center text-[15px] font-semibold leading-snug">
            Mostre a tela ao atendente,
            <br />
            pra validar regras
          </p>

          <div className="ticket mt-5 w-full overflow-hidden rounded-2xl bg-white text-tinta" style={{ "--altura-furo": "190px" } as CSSProperties}>
            <Foto src={foto} largura={330} className="h-[140px]" />
            <div className="flex items-center gap-2 px-4 pt-3">
              <Logo sigla={restaurante.logo_sigla} cor={restaurante.logo_cor} tamanho={30} />
              <p className="text-[13px] font-semibold">{restaurante.nome}</p>
            </div>
            <div className="mx-4 mt-3 border-t border-dashed border-cinza-linha" />
            <div className="px-4 pb-4 pt-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[17px] font-bold">{TITULO[principal.tipo]}</p>
                <EtiquetaVerde>Check-in realizado</EtiquetaVerde>
              </div>
              <p className="text-[13px] text-cinza">{item(principal.menu_item_id)?.nome}</p>
              {lista.slice(1).map((u) => (
                <p key={u.id} className="mt-2 text-[13px]">
                  <b>+ {TITULO[u.tipo]}:</b>{" "}
                  <span className="text-cinza">
                    {item(u.menu_item_id)?.nome}
                    {u.tipo === "cortesia" ? " na compra de um prato" : ""}
                  </span>
                </p>
              ))}
              {campanha && lista.some((u) => u.tipo !== "premio") && (
                <div className="mt-2 flex gap-1">
                  <Pilula>{campanha.dias.map(siglaDia).join(" e ")}</Pilula>
                  <Pilula>
                    {campanha.hora_inicio}h-{campanha.hora_fim}h
                  </Pilula>
                </div>
              )}
              <p className="mt-3 text-xs font-semibold">Recado da {restaurante.nome}</p>
              <p className="text-xs leading-snug text-cinza">{recado}</p>
            </div>
          </div>

          <span className="mt-6 flex items-center gap-1.5 rounded-full bg-white/85 px-5 py-2 text-sm font-semibold text-cinza">
            <Check size={15} /> Check-in realizado · {dataCurta(checkin.criado_em)}, {horaMinuto(checkin.criado_em)}
          </span>
          <Link href="/app/perfil" className="mt-4 text-xs text-white/90 underline-offset-2 hover:underline">
            Ver minha cartela no perfil
          </Link>
        </div>
      </FundoEscuro>
    </Palco>
  );
}

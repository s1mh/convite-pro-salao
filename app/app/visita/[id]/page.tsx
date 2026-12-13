// Tela 9, sucesso: o selo na cartela. Se a cartela completou, a recompensa foi desbloqueada.
// Quem chegou sem convite (QR já sentado) vê o convite de volta guardado.
import { Gift } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Palco, Verificacoes, type Decisao } from "@/components/cliente/palco";
import { Fechar, FundoEscuro, Selos } from "@/components/cliente/pecas";
import { dataCurta, horaMinuto } from "@/lib/formato";
import { REGRAS } from "@/lib/regras/config";
import { lerVisita } from "@/lib/servidor/visita";
import { clienteDemo } from "@/lib/servidor/visitante";

// Tela do celular: lê cookies e o banco a cada pedido. A navegação espera a próxima tela
// pronta, como num app, em vez de piscar "Carregando...".
export const instant = false;

export default async function Sucesso({ params }: PageProps<"/app/visita/[id]">) {
  const { id } = await params;
  const v = await lerVisita(id, await clienteDemo());
  if (!v) notFound();
  const { checkin, decisao, restaurante, cartela, usos, volta } = v;
  const completou = !!decisao?.cartela?.completou;
  const premio = cartela ? v.cardapio.find((i) => i.id === cartela.premio_item) : null;
  const temBeneficio = usos.length > 0;

  const decisoes: Decisao[] = [
    {
      etiqueta: "Check-in",
      tom: "dado",
      texto: `Visita registrada${checkin.origem === "qr_mesa" ? " pelo QR do salão" : " pelo botão (GPS)"}, ${dataCurta(checkin.criado_em)} às ${horaMinuto(checkin.criado_em)}. ${
        checkin.em_horario_ocioso ? "Horário tranquilo: o bônus vale." : "Fora dos horários do convite: sem bônus."
      }`,
    },
  ];
  if (decisao?.cartela)
    decisoes.push({
      etiqueta: "Cartela",
      tom: "regra",
      texto: `${decisao.selos} selo(s): ${decisao.cartela.selosAntes} → ${decisao.cartela.selosDepois} de ${decisao.cartela.necessarios}.${
        decisao.cartela.nova ? " Cartela nova, válida por 3 meses." : ""
      }${completou ? " Completou: o prêmio sai nesta visita." : ""} Um selo por dia por restaurante.`,
    });
  if (decisao?.avisos.length)
    decisoes.push({ etiqueta: "Ficou para depois", tom: "regra", texto: <ul className="space-y-0.5">{decisao.avisos.map((a) => <li key={a}>– {a}</li>)}</ul> });
  if (decisao?.conviteDeVolta)
    decisoes.push({
      etiqueta: "Convite de volta",
      tom: "regra",
      texto: (
        <>
          Chegou sem convite: não usou o 2 por 1, porque já tinha decidido vir, e {decisao.conviteDeVolta.id ? "ganhou um convite de volta, já salvo:" : "não ganhou convite de volta:"}
          <Verificacoes itens={decisao.conviteDeVolta.verificacoes} />
        </>
      ),
    });
  if (decisao)
    decisoes.push({
      etiqueta: "Antifraude",
      tom: "regra",
      texto: `Aparelho com ${decisao.contexto.contasNoAparelho} conta(s) hoje (alerta com mais de ${REGRAS.checkin.contasPorAparelhoPorDia})${
        decisao.suspeito ? ": marcado como suspeito no painel, sem bloquear." : "."
      } Limite do dia: ${decisao.contexto.usosHoje} de ${decisao.contexto.tetoDiario ?? "–"} benefícios já usados antes desta visita.`,
    });

  return (
    <Palco etapa="sucesso" tela={{ numero: "9", nome: "Check-in feito" }} decisoes={decisoes} escuro>
      <FundoEscuro foto={restaurante.foto_capa}>
        <div className="flex min-h-[760px] flex-col items-center px-5 pb-8 pt-4 sm:pt-12">
          <Fechar href={`/app/comer-fora/${restaurante.id}`} />
          {completou ? (
            <>
              <span className="mt-12 flex h-16 w-16 rotate-[-8deg] items-center justify-center rounded-full bg-vermelho shadow-lg">
                <Gift size={28} />
              </span>
              <p className="mt-4 text-xs text-white/70">Check-in feito com sucesso</p>
              <p className="mt-1 text-center text-xl font-bold leading-snug">Você desbloqueou uma recompensa!</p>
            </>
          ) : (
            <>
              <p className="mt-16 text-xs text-white/70">Benefícios pra você</p>
              <p className="mt-1 text-center text-[15px] font-semibold leading-snug">
                Continue acumulando selos pra ganhar
                <br />
                recompensas!
              </p>
            </>
          )}

          {cartela && (
            <div className="mt-6 w-full rounded-2xl bg-white p-4 text-tinta">
              <Selos total={cartela.selos_necessarios} preenchidos={cartela.selos} sigla={restaurante.logo_sigla} cor={restaurante.logo_cor} tamanho={40} />
              <div className="mt-5 flex items-end justify-between">
                <div className="text-[13px] leading-tight">
                  <p className="font-semibold">{restaurante.nome}</p>
                  <p className="text-xs text-cinza">
                    {completou ? `Recompensa: ${premio?.nome.toLowerCase()}` : `Cartela válida até ${dataCurta(cartela.valida_ate)}/${cartela.valida_ate.slice(0, 4)}`}
                  </p>
                </div>
                <span className="rounded-full bg-cinza-claro px-3 py-1.5 text-xs font-semibold">Ver recompensas</span>
              </div>
            </div>
          )}

          {decisao?.avisos
            .filter((a) => a.startsWith("O 2 por 1 fica guardado"))
            .map((a) => (
              <p key={a} className="mt-4 max-w-[300px] text-center text-xs text-white/85">
                {a}
              </p>
            ))}

          {volta && (
            <div className="mt-4 w-full rounded-2xl bg-white/95 p-4 text-tinta">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-cinza">Guardamos pra sua próxima visita</p>
              <p className="mt-1 text-[15px] font-semibold">{volta.titulo}</p>
              <p className="text-[13px] text-cinza">{volta.texto}</p>
            </div>
          )}

          <Link
            href={temBeneficio ? `/app/visita/${checkin.id}/atendente` : "/app/perfil"}
            className="mt-auto rounded-full bg-white px-8 py-2.5 text-sm font-semibold text-tinta"
          >
            {temBeneficio ? (completou ? "Ver recompensa" : "Ver benefício") : "Ver minha cartela"}
          </Link>
          <p className="mt-4 text-xs text-white/80">Ver detalhes e regras</p>
        </div>
      </FundoEscuro>
    </Palco>
  );
}

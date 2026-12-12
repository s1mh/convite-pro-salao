// Painel de resultados (seção 10). Usado na tela do restaurante e na visão iFood do modo demo.
import { AlertTriangle, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { dataCurta, horaMinuto, pct, reais } from "@/lib/formato";
import { REGRAS } from "@/lib/regras/config";
import type { carregarResultados } from "@/lib/servidor/simulacao";
import { Cartao, Indicador } from "./pecas";

type Dados = Awaited<ReturnType<typeof carregarResultados>>;

export function SeloSimulado() {
  return <span className="rounded-full bg-amarelo-claro px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#8a6100]">simulado</span>;
}

export function PainelResultados({ r, visaoIfood = false, resumo }: { r: Dados; visaoIfood?: boolean; resumo?: ReactNode }) {
  const selo = r.simulado ? <SeloSimulado /> : null;
  if (r.teste.clientes === 0)
    return (
      <Cartao className="text-sm">
        <p className="font-semibold">Ainda não há convites para comparar.</p>
        <p className="mt-1 text-cinza">
          O painel compara quem recebeu o convite com o grupo de controle. No modo demo, use{" "}
          <Link href="/demo" className="font-medium text-vermelho underline">
            Simular 4 semanas
          </Link>{" "}
          para ver o painel com dados simulados.
        </p>
      </Cartao>
    );

  const limiteAlerta = Math.abs(REGRAS.resultados.alertaDeliveryAbaixoDe);
  const funil = [
    { rotulo: "Receberam o convite", valor: r.funil.convidados },
    { rotulo: "Salvaram", valor: r.funil.salvaram },
    { rotulo: "Visitaram o salão", valor: r.funil.primeiraVisita },
    { rotulo: "Voltaram", valor: r.funil.voltaram },
  ];

  return (
    <div className="space-y-5">
      {/* Os dois números que respondem "funcionou?" (seção 10). */}
      <div className="grid gap-4 md:grid-cols-2">
        <Cartao>
          <div className="flex items-center gap-2 text-sm text-cinza">
            <Users size={16} /> Visitas a mais geradas pelo convite {selo}
          </div>
          <p className="mt-2 text-5xl font-semibold tracking-tight text-verde">{r.visitasAMais !== null && r.visitasAMais > 0 ? `+${r.visitasAMais}` : (r.visitasAMais ?? "–")}</p>
          <p className="mt-2 text-sm">
            <b>{pct(r.teste.taxaVisita)}</b> de quem recebeu o convite visitou o salão, contra <b>{pct(r.controle.taxaVisita)}</b> do grupo de controle, que não recebeu.
          </p>
        </Cartao>
        <Cartao className={r.alertaDelivery ? "border-vermelho bg-vermelho-claro" : ""}>
          <div className="flex items-center gap-2 text-sm text-cinza">
            {r.alertaDelivery ? <AlertTriangle size={16} className="text-vermelho" /> : <ShieldCheck size={16} />} Delivery de quem recebeu, contra o controle {selo}
          </div>
          <p className={`mt-2 text-5xl font-semibold tracking-tight ${r.alertaDelivery ? "text-vermelho" : r.amostraPequena ? "text-cinza-medio" : "text-tinta"}`}>{pct(r.variacaoDelivery, { sinal: true, casas: 1 })}</p>
          <p className="mt-2 text-sm">
            {r.alertaDelivery ? (
              <>
                <b className="text-vermelho">Alerta:</b> quem recebeu o convite passou a pedir mais de {pct(limiteAlerta)} menos delivery que o controle. O convite pode estar trocando delivery por salão. Reveja a campanha.
              </>
            ) : r.amostraPequena ? (
              <>
                Grupo de controle ainda pequeno ({r.controle.clientes} clientes, mínimo {REGRAS.resultados.amostraMinimaControle}): é cedo para concluir. O alerta só dispara com amostra
                suficiente.
              </>
            ) : (
              <>Dentro do limite de {pct(limiteAlerta)}: o convite trouxe visitas sem tirar pedidos do delivery.</>
            )}
          </p>
        </Cartao>
      </div>

      {resumo}

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Cartao>
          <div className="flex items-center gap-2">
            <p className="font-semibold">Funil do convite</p>
            {selo}
          </div>
          <p className="text-xs text-cinza">Grupo de teste, últimas {r.dias / 7} semanas. Visita conta até {REGRAS.resultados.janelaVisitaDias} dias depois do convite.</p>
          <div className="mt-4 space-y-3">
            {funil.map((f, i) => (
              <div key={f.rotulo}>
                <div className="flex justify-between text-sm">
                  <span>{f.rotulo}</span>
                  <span>
                    <b>{f.valor}</b> {i > 0 && <span className="text-cinza">· {pct(f.valor / Math.max(1, r.funil.convidados))}</span>}
                  </span>
                </div>
                <div className="mt-1 h-2.5 rounded-full bg-cinza-claro">
                  <div className="h-2.5 rounded-full bg-vermelho" style={{ width: `${Math.max(2, (f.valor / Math.max(1, r.funil.convidados)) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Cartao>

        <Cartao>
          <div className="flex items-center gap-2">
            <p className="font-semibold">Teste x controle</p>
            {selo}
          </div>
          <p className="text-xs text-cinza">Os dois grupos passaram nas mesmas regras. Só o teste recebeu o convite.</p>
          <table className="mt-3 w-full text-sm">
            <thead className="text-left text-xs text-cinza">
              <tr>
                <th className="py-1.5 font-normal" />
                <th className="py-1.5 text-right font-normal">Teste</th>
                <th className="py-1.5 text-right font-normal">Controle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cinza-linha">
              <Linha rotulo="Clientes" a={r.teste.clientes} b={r.controle.clientes} />
              <Linha rotulo="Visitaram o salão" a={r.teste.visitaram} b={r.controle.visitaram} />
              <Linha rotulo="Taxa de visita" a={pct(r.teste.taxaVisita, { casas: 1 })} b={pct(r.controle.taxaVisita, { casas: 1 })} />
              <Linha rotulo="Delivery depois / esperado" a={pct(r.teste.deliveryContraEsperado)} b={pct(r.controle.deliveryContraEsperado)} />
            </tbody>
          </table>
          {r.amostraPequena && (
            <p className="mt-3 text-xs text-cinza">Grupo de controle pequeno ({r.controle.clientes} clientes): num piloto real, esperar mais semanas antes de concluir.</p>
          )}
        </Cartao>
      </div>

      <div className={`grid grid-cols-2 gap-3 ${visaoIfood ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
        <Indicador rotulo="Taxa de primeira visita" valor={pct(r.taxaPrimeiraVisita)} detalhe="Métrica principal: convidados que visitaram" />
        <Indicador rotulo="Segunda visita" valor={pct(r.segundaVisita.taxa)} detalhe={`${r.segundaVisita.clientes} de ${r.segundaVisita.de} clientes voltaram`} />
        <Indicador rotulo="Visitas em horário ocioso" valor={pct(r.eficiencia.taxa)} detalhe={`${r.eficiencia.ociosos} de ${r.eficiencia.total} check-ins`} />
        <Indicador rotulo="Custo por visita a mais" valor={r.custoPorVisitaAMais === null ? "–" : reais(r.custoPorVisitaAMais)} detalhe={`${reais(r.totalDescontos)} em ${r.usos} descontos`} />
        {visaoIfood && <Indicador rotulo="Restaurantes ativos" valor={`${r.ativacao.ativos} de ${r.ativacao.total}`} detalhe="Campanha aprovada e check-in na semana" />}
      </div>

      <Cartao>
        <div className="flex items-center gap-2">
          <p className="font-semibold">Check-ins suspeitos</p>
          {r.suspeitos.some((s) => s.simulado) && <SeloSimulado />}
        </div>
        <p className="text-xs text-cinza">Mesmo aparelho em mais de {REGRAS.checkin.contasPorAparelhoPorDia} contas no mesmo dia. O desconto não é bloqueado, só fica marcado aqui.</p>
        {r.suspeitos.length ? (
          <ul className="mt-3 divide-y divide-cinza-linha text-sm">
            {r.suspeitos.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3 py-2">
                <AlertTriangle size={15} className="text-vermelho" />
                <span className="flex-1">
                  {s.customers?.primeiro_nome ?? "Cliente"}
                  {visaoIfood && s.restaurants && <span className="text-cinza"> · {s.restaurants.nome}</span>}
                </span>
                <span className="text-cinza">Aparelho {s.device_id}</span>
                <span className="text-cinza">
                  {dataCurta(s.criado_em)} {horaMinuto(s.criado_em)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-cinza">Nenhum check-in suspeito no período.</p>
        )}
      </Cartao>
    </div>
  );
}

function Linha({ rotulo, a, b }: { rotulo: string; a: ReactNode; b: ReactNode }) {
  return (
    <tr>
      <td className="py-1.5">{rotulo}</td>
      <td className="py-1.5 text-right font-medium">{a}</td>
      <td className="py-1.5 text-right">{b}</td>
    </tr>
  );
}


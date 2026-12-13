// Resultados (seção 10): quem recebeu o convite contra o grupo de controle, nas últimas 4 semanas.
// Todos os números vêm de calcularResultados (lib/regras/resultados.ts), testada. No topo, a IA
// resume a semana e sugere um ajuste, que as regras do copiloto conferem antes de ir ao ar.
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { BastidoresRestaurante } from "@/components/restaurante/bastidores-restaurante";
import { Carregando, Cartao, ComBastidores, DecisaoRestaurante, IconeIA, Titulo } from "@/components/restaurante/pecas";
import { BotoesSimulacao, ResumoSemana } from "@/components/restaurante/resultados";
import { dataCurta, horaMinuto, pct, reais } from "@/lib/formato";
import { REGRAS } from "@/lib/regras/config";
import { carregarResultados, haSimulacao, type ResultadosPainel } from "@/lib/servidor/simulacao";
import { iaForaDoAr } from "@/lib/servidor/ia-demo";
import { restauranteDemo } from "@/lib/servidor/restaurante";
import { obterResumo } from "@/lib/servidor/resumo";
import { idVisitante } from "@/lib/servidor/visitante";

export default function PaginaResultados() {
  return (
    <Suspense fallback={<Carregando />}>
      <Resultados />
    </Suspense>
  );
}

async function Resultados() {
  const r = await restauranteDemo();
  const [res, simulacao] = await Promise.all([carregarResultados(new Date(), r.id), haSimulacao()]);
  const vazio = res.teste.clientes === 0 && res.controle.clientes === 0;

  return (
    <ComBastidores
      bastidores={
        <BastidoresRestaurante>
          <BotoesSimulacao haSimulacao={simulacao} />
          <ComoCalcula res={res} />
        </BastidoresRestaurante>
      }
    >
      <Titulo
        titulo="Resultados"
        subtitulo={`Últimas ${res.dias / 7} semanas · quem recebeu o convite contra o grupo de controle, que não recebe`}
        acao={res.simulado ? <Simulado grande /> : undefined}
      />

      {vazio ? (
        <Cartao>
          <p className="font-semibold">Ainda não há convites para medir</p>
          <p className="mt-1 text-sm text-cinza">
            Os resultados comparam 4 semanas de convites com o grupo de controle. Para ver o painel cheio, simule 4 semanas no painel ao lado.
          </p>
        </Cartao>
      ) : (
        <div className="space-y-4">
          <Suspense
            fallback={
              <Cartao className="flex items-center gap-3">
                <IconeIA />
                <p className="text-sm text-cinza">O copiloto está lendo a semana e escolhendo um ajuste...</p>
              </Cartao>
            }
          >
            <ResumoNoTopo simulado={res.simulado} />
          </Suspense>

          <div className="grid gap-4 md:grid-cols-2">
            <Destaque
              rotulo="Visitas a mais geradas pelo convite"
              valor={res.visitasAMais === null ? "–" : `${res.visitasAMais > 0 ? "+" : ""}${res.visitasAMais}`}
              detalhe={`${pct(res.teste.taxaVisita, { casas: 1 })} de quem recebeu fez a primeira visita, contra ${pct(res.controle.taxaVisita, { casas: 1 })} do controle, que achou o salão sozinho.`}
              simulado={res.simulado}
            />
            <Destaque
              rotulo="Variação do delivery contra o controle"
              valor={pct(res.variacaoDelivery, { sinal: true, casas: 1 })}
              detalhe={
                res.alertaDelivery
                  ? `Alerta: quem recebeu o convite pediu mais de ${pct(-REGRAS.resultados.alertaDeliveryAbaixoDe)} menos delivery que o controle.`
                  : `Dentro do limite: o alerta dispara se cair mais de ${pct(-REGRAS.resultados.alertaDeliveryAbaixoDe)}.`
              }
              alerta={res.alertaDelivery}
              simulado={res.simulado}
            />
          </div>

          <ComoSabemos res={res} />

          {res.amostraPequena && (
            <p className="flex items-center gap-2 rounded-lg bg-amarelo-claro px-4 py-2.5 text-sm text-[#8a6100]">
              <AlertTriangle size={15} /> Só {res.controle.clientes} clientes no grupo de controle: ainda é cedo para concluir.
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Numero rotulo="Taxa de primeira visita" valor={pct(res.taxaPrimeiraVisita, { casas: 1 })} detalhe={`${res.teste.visitaram} de ${res.teste.clientes} convidados, em até 30 dias`} />
            <Numero
              rotulo="Visitas no horário tranquilo"
              valor={pct(res.eficiencia.taxa)}
              detalhe={`${res.eficiencia.ociosos} de ${res.eficiencia.total} check-ins: a cozinha fica livre no pico`}
            />
            <Numero
              rotulo="Segunda visita"
              valor={pct(res.segundaVisita.taxa)}
              detalhe={`${res.segundaVisita.clientes} de ${res.segundaVisita.de} clientes voltaram em 30 dias (no Rio, 63%, segundo o iFood via imprensa)`}
            />
            <Numero
              rotulo="Custo por visita a mais"
              valor={res.custoPorVisitaAMais === null ? "–" : reais(res.custoPorVisitaAMais)}
              detalhe={`${reais(res.custoBeneficios)} em itens dados, pagos pelo restaurante`}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Cartao>
              <p className="font-semibold">Do convite à volta</p>
              <p className="text-xs text-cinza">Grupo de teste, convite de primeira visita</p>
              <Funil
                etapas={[
                  ["Receberam o convite", res.funil.convidados],
                  ["Salvaram o benefício", res.funil.salvaram],
                  ["Fizeram a primeira visita", res.funil.primeiraVisita],
                  ["Voltaram de novo", res.funil.voltaram],
                ]}
              />
              <p className="mt-3 text-xs text-cinza">Além desses, {res.convitesVolta} clientes que já conheciam o salão receberam o convite de volta (lembrete da cartela).</p>
            </Cartao>

            <Cartao>
              <p className="font-semibold">Teste contra controle</p>
              <p className="text-xs text-cinza">Clientes parecidos, separados por sorteio: 8 em cada 10 recebem o convite, 2 em cada 10 não recebem</p>
              <table className="mt-3 w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-cinza">
                    <th className="pb-2 font-normal" />
                    <th className="pb-2 text-right font-normal">Teste (com convite)</th>
                    <th className="pb-2 text-right font-normal">Controle (sem convite)</th>
                  </tr>
                </thead>
                <tbody className="[&_td]:border-t [&_td]:border-cinza-linha [&_td]:py-2">
                  <Linha rotulo="Clientes no grupo" a={res.teste.clientes} b={res.controle.clientes} />
                  <Linha rotulo="Fizeram a primeira visita" a={res.teste.visitaram} b={res.controle.visitaram} />
                  <Linha rotulo="Taxa de primeira visita" a={pct(res.teste.taxaVisita, { casas: 1 })} b={pct(res.controle.taxaVisita, { casas: 1 })} />
                  <Linha
                    rotulo="Delivery, comparado ao ritmo de antes"
                    a={pct(res.teste.deliveryContraEsperado === null ? null : res.teste.deliveryContraEsperado - 1, { sinal: true, casas: 1 })}
                    b={pct(res.controle.deliveryContraEsperado === null ? null : res.controle.deliveryContraEsperado - 1, { sinal: true, casas: 1 })}
                  />
                </tbody>
              </table>
              <p className="mt-3 text-xs text-cinza">
                Custo dos itens: 2 por 1 {reais(res.custoPorTipo.dois_por_um)}, cortesias {reais(res.custoPorTipo.cortesia)}, prêmios {reais(res.custoPorTipo.premio)}. Sem comissão no salão: para o iFood, o canal
                é quase de graça.
              </p>
            </Cartao>
          </div>

          <Cartao>
            <p className="flex items-center gap-2 font-semibold">
              <ShieldAlert size={16} /> Check-ins suspeitos
            </p>
            <p className="text-xs text-cinza">Mesmo aparelho em mais de {REGRAS.checkin.contasPorAparelhoPorDia} contas no mesmo dia. O sistema marca e não bloqueia: a equipe confere.</p>
            {res.suspeitos.length ? (
              <ul className="mt-3 divide-y divide-cinza-linha text-sm">
                {res.suspeitos.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <span>
                      {s.customers?.primeiro_nome ?? "Cliente"} · {dataCurta(s.criado_em)} às {horaMinuto(s.criado_em)}
                    </span>
                    <span className="flex items-center gap-2 text-xs text-cinza">
                      aparelho {s.device_id.slice(-6)} {s.simulado && <Simulado />}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-cinza">Nenhum nas últimas 4 semanas.</p>
            )}
          </Cartao>
        </div>
      )}
    </ComBastidores>
  );
}

// Gera o resumo na primeira visita e guarda; nas próximas, lê do banco.
async function ResumoNoTopo({ simulado }: { simulado: boolean }) {
  const resumo = await obterResumo(await idVisitante(), await iaForaDoAr());
  return resumo ? <ResumoSemana resumo={resumo} simulado={simulado} /> : null;
}

function Simulado({ grande = false }: { grande?: boolean }) {
  return <span className={`w-fit rounded-full bg-amarelo-claro font-medium text-[#8a6100] ${grande ? "px-3 py-1 text-xs" : "px-2 py-0.5 text-[10px]"}`}>simulado</span>;
}

function Destaque({ rotulo, valor, detalhe, alerta = false, simulado }: { rotulo: string; valor: string; detalhe: string; alerta?: boolean; simulado: boolean }) {
  return (
    <Cartao className={alerta ? "border-vermelho bg-vermelho-claro" : ""}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-cinza">{rotulo}</p>
        {simulado && <Simulado />}
      </div>
      <p className={`mt-1 text-4xl font-semibold ${alerta ? "text-vermelho-escuro" : ""}`}>{valor}</p>
      <p className="mt-1.5 text-sm text-cinza">{detalhe}</p>
    </Cartao>
  );
}

function Numero({ rotulo, valor, detalhe }: { rotulo: string; valor: string; detalhe: string }) {
  return (
    <Cartao className="p-4">
      <p className="text-xs text-cinza">{rotulo}</p>
      <p className="mt-1 text-2xl font-semibold">{valor}</p>
      <p className="mt-0.5 text-xs text-cinza">{detalhe}</p>
    </Cartao>
  );
}

function Funil({ etapas }: { etapas: [string, number][] }) {
  const max = Math.max(1, etapas[0][1]);
  return (
    <ul className="mt-3 space-y-2.5">
      {etapas.map(([rotulo, valor]) => (
        <li key={rotulo}>
          <div className="flex justify-between text-sm">
            <span>{rotulo}</span>
            <span className="font-semibold tabular-nums">{valor}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-cinza-claro">
            <div className="h-2 rounded-full bg-vermelho" style={{ width: `${(valor / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Linha({ rotulo, a, b }: { rotulo: string; a: ReactNode; b: ReactNode }) {
  return (
    <tr>
      <td>{rotulo}</td>
      <td className="text-right tabular-nums">{a}</td>
      <td className="text-right tabular-nums">{b}</td>
    </tr>
  );
}

// "Deixe claro quem usa e qual número mostra que funcionou": a conta das visitas a mais, com os números do painel.
function ComoSabemos({ res }: { res: ResultadosPainel }) {
  const esperado = res.visitasAMais === null ? null : res.teste.visitaram - res.visitasAMais;
  const taxa = (v: number | null) => pct(v, { casas: 1 });
  return (
    <Cartao>
      <p className="font-semibold">Como sabemos que funcionou</p>
      <ol className="mt-3 grid gap-4 text-sm md:grid-cols-3">
        <Etapa numero={1} titulo="Quem usa">
          Clientes de delivery da Nonna Rosa que pediram pelo menos 2 vezes em 60 dias, moram a até 3 km e nunca foram ao salão. Nestas 4 semanas, foram{" "}
          {res.teste.clientes + res.controle.clientes}.
        </Etapa>
        <Etapa numero={2} titulo="O sorteio">
          Um sorteio separou esses clientes em dois grupos parecidos: <b>{res.teste.clientes} receberam o convite</b> (grupo de teste) e <b>{res.controle.clientes} não receberam</b> (grupo de
          controle). A única diferença entre eles é o convite.
        </Etapa>
        <Etapa numero={3} titulo="O número que prova">
          Com convite, {res.teste.visitaram} de {res.teste.clientes} foram ao salão ({taxa(res.teste.taxaVisita)}). Sem convite, {res.controle.visitaram} de {res.controle.clientes} {res.controle.visitaram === 1 ? "foi sozinho" : "foram sozinhos"} (
          {taxa(res.controle.taxaVisita)}).
          {esperado !== null && (
            <>
              {" "}
              Sem o convite, uns {esperado} dos {res.teste.clientes} teriam ido. Foram {res.teste.visitaram}:{" "}
              <b>{res.visitasAMais! > 0 ? `o convite trouxe ${res.visitasAMais} visitas a mais.` : "o convite ainda não trouxe visitas a mais."}</b>
            </>
          )}
        </Etapa>
      </ol>
      <p className="mt-4 border-t border-cinza-linha pt-3 text-sm text-cinza">
        {res.alertaDelivery ? "Atenção: o delivery caiu." : "E o delivery não caiu."} Quem recebeu o convite ficou {pct(res.variacaoDelivery, { sinal: true, casas: 1 })} em pedidos de
        delivery comparado ao controle. Se cair mais de {pct(-REGRAS.resultados.alertaDeliveryAbaixoDe)}, o painel acende um alerta.
      </p>
    </Cartao>
  );
}

function Etapa({ numero, titulo, children }: { numero: number; titulo: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-vermelho text-xs font-semibold text-white">{numero}</span>
      <span className="leading-relaxed">
        <b className="block">{titulo}</b>
        {children}
      </span>
    </li>
  );
}

function ComoCalcula({ res }: { res: ResultadosPainel }) {
  return (
    <>
      <DecisaoRestaurante etiqueta="Número principal" tom="regra">
        Taxa de primeira visita: de quem recebeu o convite de primeira visita, quantos fizeram o primeiro check-in em até 30 dias.
      </DecisaoRestaurante>
      <DecisaoRestaurante etiqueta="Visitas a mais" tom="regra">
        (taxa do teste − taxa do controle) × convidados = ({pct(res.teste.taxaVisita, { casas: 1 })} − {pct(res.controle.taxaVisita, { casas: 1 })}) × {res.teste.clientes}. O controle mostra
        quem iria de qualquer jeito; só a diferença é mérito do convite.
      </DecisaoRestaurante>
      <DecisaoRestaurante etiqueta="Proteções" tom="regra">
        Delivery: cada cliente é comparado com o próprio ritmo das 4 semanas antes do convite, e o grupo de teste com o de controle. Se cair mais de{" "}
        {pct(-REGRAS.resultados.alertaDeliveryAbaixoDe)}, acende um alerta. Horário tranquilo: a parte das visitas que caiu em horas com o salão abaixo de 40% ocupado, para não lotar a
        cozinha no pico.
      </DecisaoRestaurante>
      <DecisaoRestaurante etiqueta="Grupo de controle" tom="dado">
        Cada cliente é sorteado uma vez só: 8 em cada 10 vão para o teste e 2 para o controle. O controle nunca vê o convite, mas o sistema anota quem teria recebido, para comparar grupos iguais. Os
        clientes das demos dos testadores ficam fora da conta.
      </DecisaoRestaurante>
    </>
  );
}

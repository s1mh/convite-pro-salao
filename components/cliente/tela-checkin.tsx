// Tela 9: check-in no salão, pelas duas portas (QR fixo do salão ou botão com GPS).
// Fundo escuro desfocado, cartela com os selos e o prêmio, os benefícios desta visita
// (calculados pela própria regra 6.5) e "Fazer check-in".
import { QrCode } from "lucide-react";
import { cookies } from "next/headers";
import { COOKIE_FALHA, COOKIE_RECUSA, FALHAS, lerFalha } from "@/lib/demo/cenarios";
import { TEXTOS_CONSENTIMENTO } from "@/lib/regras/consentimento";
import { REGRAS } from "@/lib/regras/config";
import { GPS_LONGE_M, GPS_NO_SALAO_M, lerContextoSalao, previaDaVisita, type PortaPedida } from "@/lib/servidor/checkin";
import { buscarCardapio } from "@/lib/servidor/dados";
import { agora } from "@/lib/servidor/relogio";
import { clienteDemo } from "@/lib/servidor/visitante";
import { FormularioCheckin } from "./formulario-checkin";
import { Palco, type Decisao } from "./palco";
import { Fechar, Foto, FundoEscuro, Logo, Pilula, Selos } from "./pecas";

const NOMES = { dois_por_um: "2 por 1", cortesia: "Cortesia", premio: "Prêmio da cartela" };

export async function TelaCheckin({ restauranteId, porta }: { restauranteId: string; porta: PortaPedida }) {
  const [clienteId, momento, loja] = await Promise.all([clienteDemo(), agora(), cookies()]);
  const falha = lerFalha(loja.get(COOKIE_FALHA)?.value);
  const ctx = await lerContextoSalao({ clienteId, restauranteId, porta, agora: momento, falha });

  if (!ctx || (porta.tipo === "qr_mesa" && (ctx.entrada.porta.tipo !== "qr_mesa" || !ctx.entrada.porta.qrDoRestaurante))) {
    return (
      <Palco etapa="checkin" tela={{ numero: "9", nome: "Check-in" }} decisoes={[{ etiqueta: "QR inválido", tom: "falha", texto: "A assinatura secreta deste QR não é a da Nonna Rosa: check-in recusado. Ninguém consegue imprimir um QR falso." }]}>
        <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
          <QrCode size={40} className="text-cinza" />
          <p className="font-semibold">Este QR Code não é válido</p>
          <p className="text-sm text-cinza">Peça ajuda ao atendente do restaurante.</p>
        </div>
      </Palco>
    );
  }

  const { restaurante, campanha, cliente } = ctx;
  const cardapio = await buscarCardapio(restaurante.id);
  const nome = (id: string | null) => cardapio.find((i) => i.id === id)?.nome ?? "";
  // A cartela aberta guarda o prêmio de quando começou; a campanha pode ter mudado depois.
  const idPremio = ctx.entrada.cartelaAberta?.premio_item ?? campanha?.premio_item ?? null;
  const premio = idPremio ? cardapio.find((i) => i.id === idPremio) : null;
  const previa = previaDaVisita(ctx);
  const total = ctx.entrada.cartelaAberta?.necessarios ?? campanha?.selos_cartela ?? 5;
  const selos = previa.cartela && !previa.cartela.nova ? previa.cartela.selosAntes : 0;
  const recusa = (() => {
    try {
      return JSON.parse(loja.get(COOKIE_RECUSA)?.value ?? "null") as { motivo: string; erro: string; falha: string | null } | null;
    } catch {
      return null;
    }
  })();

  const itemDo = (b: keyof typeof NOMES) =>
    b === "dois_por_um" ? nome(campanha?.item_2por1 ?? null) : b === "cortesia" ? `${nome(campanha?.bonus_item ?? null)} na compra de um prato` : nome(idPremio);

  const decisoes: Decisao[] = [];
  if (falha) decisoes.push({ etiqueta: "Falha ligada", tom: "falha", texto: `${FALHAS[falha]}: vale para a próxima tentativa.` });
  if (recusa)
    decisoes.push({
      etiqueta: "Última tentativa",
      tom: "falha",
      texto: `Check-in recusado: “${recusa.erro}”${recusa.falha ? " (falha de teste)" : ""}`,
    });
  decisoes.push(
    ctx.entrada.porta.tipo === "qr_mesa"
      ? {
          etiqueta: "QR do salão",
          tom: "regra",
          texto: `${cliente.primeiro_nome} escaneou o QR do display, o mesmo em todas as mesas e no balcão. O QR tem uma assinatura secreta, então não dá para falsificar, e é impresso uma vez só. Quem escaneia já prova que está no salão.`,
        }
      : {
          etiqueta: "GPS",
          tom: "regra",
          texto: `Check-in pelo botão do app: o GPS confere a distância. Nesta demo, o GPS é simulado: a ${falha === "gps_longe" ? GPS_LONGE_M : GPS_NO_SALAO_M} m (máximo ${restaurante.raio_gps_m} m).`,
        },
  );
  if (restaurante.usa_palavra_do_dia)
    decisoes.push({
      etiqueta: "Palavra do dia",
      tom: "regra",
      texto: `A Nonna Rosa escolheu usar (é opcional). O garçom fala a palavra e o cliente digita; vale com ou sem acento e maiúscula. Tentativas erradas hoje: ${ctx.tentativas} de ${REGRAS.checkin.tentativasPalavraPorDia}. A palavra está nos atalhos, mais abaixo.`,
    });
  decisoes.push({
    etiqueta: "Prévia da visita",
    tom: "regra",
    texto: (
      <>
        {previa.emHorarioOcioso ? "Horário tranquilo: bônus valendo." : "Fora dos horários do convite: sem bônus."}{" "}
        {ctx.entrada.beneficioSalvo
          ? `Benefício salvo: ${ctx.entrada.beneficioSalvo.tipo === "primeira_visita" ? "primeira visita" : "volta"}.`
          : "Sem benefício salvo (chegou sem convite): não gasta o 2 por 1."}
        <ul className="mt-1 space-y-0.5">
          {previa.beneficios.map((b) => (
            <li key={b}>✓ {NOMES[b]}</li>
          ))}
          <li>✓ {previa.selos} selo(s)</li>
          {previa.avisos.map((a) => (
            <li key={a} className="text-zinc-500">
              – {a}
            </li>
          ))}
        </ul>
      </>
    ),
  });
  decisoes.push({
    etiqueta: "LGPD",
    tom: "regra",
    texto: "Dois consentimentos separados, nenhum já marcado. O benefício não depende do segundo (receber ofertas). É uma melhoria nossa: o app real não pede. Sem CPF, como no app real.",
  });

  return (
    <Palco etapa="checkin" tela={{ numero: "9", nome: "Check-in no salão" }} decisoes={decisoes} escuro>
      <FundoEscuro foto={restaurante.foto_capa}>
        <div className="flex min-h-[760px] flex-col items-center px-5 pb-8 pt-4 sm:pt-12">
          <Fechar href={`/app/comer-fora/${restaurante.id}`} />
          <p className="mt-6 text-center text-[15px] font-semibold leading-snug">
            Faça o check-in
            <br />e junte selos para ganhar!
          </p>

          <div className="mt-6 w-full rounded-2xl bg-white p-4 text-tinta">
            <div className="flex items-center gap-2">
              <Logo sigla={restaurante.logo_sigla} cor={restaurante.logo_cor} tamanho={32} />
              <div className="text-[13px] leading-tight">
                <p className="font-semibold">{restaurante.nome}</p>
                <p className="text-cinza">{restaurante.endereco.split(" · ")[0]}</p>
              </div>
            </div>
            {campanha && (
              <>
                <div className="mt-4">
                  <Selos total={total} preenchidos={selos} sigla={restaurante.logo_sigla} cor={restaurante.logo_cor} />
                </div>
                <div className="mt-4 border-t border-cinza-linha pt-3">
                  <p className="text-[13px] font-semibold">Recompensas</p>
                  <div className="mt-2 flex gap-3">
                    <Foto src={premio?.foto ?? null} largura={48} className="h-12 w-12 shrink-0 rounded-md" />
                    <div className="text-xs leading-snug">
                      <p className="font-semibold">
                        Junte {total} selos e ganhe {premio?.nome.toLowerCase()}
                      </p>
                      <div className="mt-1 flex gap-1">
                        <Pilula>Próxima recompensa</Pilula>
                        <Pilula>Faltam {total - selos} selos</Pilula>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-3 border-t border-cinza-linha pt-3">
                  <p className="text-[13px] font-semibold">Benefícios desta visita</p>
                  {previa.beneficios.length ? (
                    <ul className="mt-1 space-y-0.5 text-xs text-cinza">
                      {previa.beneficios.map((b) => (
                        <li key={b}>
                          <b className="text-tinta">{NOMES[b]}</b> · {itemDo(b)}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-cinza">
                      {previa.selos > 0 ? `${previa.selos === 2 ? "2 selos" : "1 selo"} na cartela` : "Sem benefícios agora"}
                    </p>
                  )}
                  {previa.avisos.filter((a) => !a.startsWith("Você já ganhou")).map((a) => (
                    <p key={a} className="mt-1 text-[11px] leading-snug text-cinza">
                      {a}
                    </p>
                  ))}
                </div>
              </>
            )}
          </div>

          <FormularioCheckin
            restaurante={restaurante.id}
            nomeRestaurante={restaurante.nome}
            porta={porta.tipo}
            token={porta.tipo === "qr_mesa" ? porta.token : undefined}
            usaPalavra={restaurante.usa_palavra_do_dia}
            textoRegistro={TEXTOS_CONSENTIMENTO.registroVisita}
            textoMarketing={TEXTOS_CONSENTIMENTO.marketing}
          />
          <p className="mt-4 text-xs text-white/80">Ver detalhes e regras</p>
        </div>
      </FundoEscuro>
    </Palco>
  );
}

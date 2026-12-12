"use client";
// Telas 7 a 10 do cliente, estáticas, no padrão visual do app (docs/REFERENCIAS.md).
// Dentro do celular só entra o que o app real mostraria: nada de demo, nada de "IA".
import Image from "next/image";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Navigation,
  Share,
  Star,
  X,
} from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { MapaFalso } from "@/components/app/pecas";
import { CANTINA, CUPONS, FOTOS, OFERTAS, PALAVRA_DO_DIA, PEDIDO, TEXTOS_IA } from "./dados";

// ---------- peças pequenas ----------

function Foto({ src, className = "", alt = "" }: { src: string; className?: string; alt?: string }) {
  return (
    <div className={`relative overflow-hidden bg-[#e8ddd2] ${className}`}>
      <Image src={src} alt={alt} fill sizes="360px" className="object-cover" unoptimized />
    </div>
  );
}

function Logo({ tamanho = 36 }: { tamanho?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full border border-cinza-linha bg-[#1f3d2b] font-bold text-[#f4e3c3]"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.34, fontFamily: "Georgia, serif" }}
    >
      {CANTINA.sigla}
    </div>
  );
}

function EtiquetaVerde({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-verde-claro px-2 py-0.5 text-[11px] font-semibold text-verde">
      <Check size={11} strokeWidth={3} /> {children}
    </span>
  );
}

function Pilula({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-cinza-claro px-2 py-0.5 text-[11px] text-cinza">{children}</span>;
}

function BotaoRedondo({ children, rotulo }: { children: ReactNode; rotulo: string }) {
  return (
    <span aria-label={rotulo} className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-tinta shadow-sm">
      {children}
    </span>
  );
}

// ---------- Tela 7: acompanhamento com o convite ----------

export function TelaAcompanhamento({ abrirConvite }: { abrirConvite: () => void }) {
  return (
    <div className="min-h-full bg-cinza-claro pb-8">
      <div className="relative h-[230px]">
        <MapaFalso className="h-full w-full" />
        <div className="absolute inset-x-0 top-12 flex items-center justify-between px-4">
          <BotaoRedondo rotulo="Voltar">
            <ChevronDown size={20} />
          </BotaoRedondo>
          <div className="flex gap-2">
            <span className="rounded-full bg-white px-3 py-2 text-xs font-semibold shadow-sm">Ajuda</span>
            <BotaoRedondo rotulo="Conversar">
              <MessageCircle size={17} />
            </BotaoRedondo>
          </div>
        </div>
      </div>

      <div className="relative -mt-6 space-y-2 px-3">
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <p className="text-[17px] font-bold leading-tight">Seu pedido está sendo preparado</p>
          <div className="mt-3 flex gap-1">
            {[1, 1, 0, 0].map((ativo, i) => (
              <span key={i} className={`h-1 flex-1 rounded-full ${ativo ? "bg-verde-icone" : "bg-cinza-linha"}`} />
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-cinza">
              Previsão de entrega: <b className="font-semibold text-tinta">{PEDIDO.previsao}</b>
            </span>
            <ChevronDown size={16} className="text-cinza" />
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg bg-white p-4">
          <Logo />
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold">{CANTINA.nome}</p>
            <p className="text-xs text-cinza">
              1 item · {PEDIDO.totalComEntrega} · {PEDIDO.pagamento}
            </p>
            <p className="truncate text-xs text-cinza">{PEDIDO.enderecoCliente}</p>
          </div>
          <ChevronRight size={16} className="text-cinza" />
        </div>

        {/* O convite: mais um cartão da pilha, no padrão dos cartões dessa tela. */}
        <div className="rounded-lg bg-white pb-4 pt-4">
          <p className="px-4 text-[15px] font-bold">Pra comer fora</p>
          <button onClick={abrirConvite} className="mt-3 block w-full px-4 text-left">
            <div className="overflow-hidden rounded-lg border border-cinza-linha">
              <div className="relative">
                <Foto src={FOTOS.lasanhaTravessa(330)} className="h-[150px]" />
                <span className="absolute left-2 top-2">
                  <EtiquetaVerde>2 por 1</EtiquetaVerde>
                </span>
              </div>
              <div className="flex gap-3 p-3">
                <Logo tamanho={32} />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold leading-snug">{TEXTOS_IA.tituloConvite}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-cinza">{TEXTOS_IA.textoConvite}</p>
                  <p className="mt-2 text-xs text-cinza">
                    {CANTINA.nome} · {CANTINA.distancia}
                  </p>
                </div>
              </div>
            </div>
          </button>
        </div>

        <div className="rounded-lg bg-white p-4">
          <p className="text-[15px] font-bold">Histórico do pedido</p>
          <ol className="mt-3 space-y-3 border-l-2 border-verde-icone pl-4 text-sm">
            <li>
              Pedido feito <span className="text-cinza">· 19:57</span>
            </li>
            <li>
              Pedido confirmado e sendo preparado <span className="text-cinza">· {PEDIDO.confirmadoAs}</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}

// ---------- Tela 8: página da Nonna Rosa no Comer Fora ----------

export function TelaRestaurante({
  salvo,
  salvar,
  voltar,
}: {
  salvo: boolean;
  salvar: () => void;
  voltar: () => void;
}) {
  return (
    <div className="relative min-h-full bg-white">
      <div className="relative">
        <Foto src={FOTOS.salao(390)} className="h-[220px]" />
        <div className="absolute inset-x-0 top-12 flex justify-between px-4">
          <button onClick={voltar}>
            <BotaoRedondo rotulo="Voltar">
              <ChevronLeft size={20} />
            </BotaoRedondo>
          </button>
          <BotaoRedondo rotulo="Compartilhar">
            <Share size={16} />
          </BotaoRedondo>
        </div>
      </div>

      <div className="relative -mt-4 rounded-t-2xl bg-white px-4 pt-4">
        <div className="flex items-start gap-3">
          <Logo tamanho={44} />
          <div className="flex-1">
            <p className="text-lg font-bold leading-tight">{CANTINA.nome}</p>
            <p className="text-[13px] text-cinza">
              {CANTINA.distancia} · {CANTINA.categoria} · {CANTINA.preco}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[13px]">
              <span className="font-semibold text-verde-icone">● Aberto agora</span>
              <span className="text-cinza">· {CANTINA.horario}</span>
              <ChevronDown size={13} className="text-cinza" />
            </p>
          </div>
        </div>
        <span className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-cinza-claro py-2.5 text-sm font-semibold">
          Como chegar <Navigation size={14} />
        </span>

        <div className="mt-4 flex gap-6 border-b border-cinza-linha text-sm">
          <span className="border-b-2 border-tinta pb-2 font-semibold">Benefícios</span>
          <span className="pb-2 text-cinza">Fotos</span>
          <span className="pb-2 text-cinza">Sobre</span>
        </div>

        <p className="mt-5 text-[17px] font-bold">Benefícios pra você</p>
        <div className="sem-barra -mx-4 mt-3 flex gap-3 overflow-x-auto px-4">
          <CartaoBeneficio
            foto={FOTOS.lasanha(160)}
            titulo={OFERTAS.doisPorUm.titulo}
            texto={OFERTAS.doisPorUm.item}
            etiquetas={["Ter e Qua", "Noite"]}
          />
          <CartaoBeneficio
            foto={FOTOS.tiramisu(160)}
            titulo={OFERTAS.bonus.titulo}
            texto={OFERTAS.bonus.item}
            etiquetas={["Ter e Qua", "19h-22h"]}
          />
          <CartaoBeneficio
            titulo={`Cartela de ${OFERTAS.cartela.selos} selos`}
            texto={`Ganhe um ${OFERTAS.cartela.premio.toLowerCase()} no último selo`}
            etiquetas={["Todos os dias"]}
            cartela
          />
        </div>

        {/* Comparação da seção 6.4, no formato do "Resumo de valores". Nunca fala mal do delivery. */}
        <p className="mt-6 text-[17px] font-bold">Hoje e no salão</p>
        <div className="mt-2 divide-y divide-cinza-linha text-sm">
          <div className="flex justify-between py-2.5">
            <span className="text-cinza">Seu pedido de hoje</span>
            <span>1 lasanha · {PEDIDO.totalComEntrega} com entrega</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="text-cinza">No salão, com o 2 por 1</span>
            <span className="font-semibold">2 lasanhas · {OFERTAS.doisPorUm.precoSalao}</span>
          </div>
        </div>

        <p className="mt-6 text-[17px] font-bold">Horários tranquilos</p>
        <p className="text-[13px] text-cinza">Mesa sobrando e o bônus valendo</p>
        <div className="mt-2 flex gap-2">
          {OFERTAS.horarios.map((h) => (
            <span key={h} className="flex items-center gap-1 rounded-lg border border-cinza-linha px-3 py-2 text-sm">
              <Clock size={13} className="text-cinza" /> {h}
            </span>
          ))}
        </div>

        <p className="mt-6 text-[17px] font-bold">O que você pode aproveitar</p>
        <div className="mt-2 grid grid-cols-2 gap-y-2 text-[13px] text-cinza">
          {["Familiar", "Vinho em taça", "Wi-fi", "Aceita reservas"].map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <Check size={13} /> {t}
            </span>
          ))}
        </div>

        <p className="mt-6 text-[17px] font-bold">Localização</p>
        <div className="mt-2 h-[110px] overflow-hidden rounded-lg">
          <MapaFalso className="h-full w-full" />
        </div>
        <p className="mt-2 flex items-center gap-1 text-[13px] text-cinza">
          <MapPin size={13} /> {CANTINA.endereco}
        </p>
      </div>

      <div className="sticky bottom-0 mt-6 flex gap-2 border-t border-cinza-linha bg-white p-3">
        <span className="flex-1 rounded-lg bg-cinza-claro py-3 text-center text-sm font-semibold">Avaliar</span>
        <button
          onClick={salvar}
          className={`flex-1 rounded-lg py-3 text-sm font-semibold text-white ${salvo ? "bg-verde-icone" : "bg-preto"}`}
        >
          {salvo ? "Benefício salvo" : "Salvar benefício"}
        </button>
      </div>
    </div>
  );
}

function CartaoBeneficio({
  foto,
  titulo,
  texto,
  etiquetas,
  cartela = false,
}: {
  foto?: string;
  titulo: string;
  texto: string;
  etiquetas: string[];
  cartela?: boolean;
}) {
  return (
    <div className="flex w-[250px] shrink-0 gap-3 rounded-lg border border-cinza-linha p-2.5">
      {cartela ? (
        <div className="flex h-[72px] w-[72px] shrink-0 flex-wrap content-center justify-center gap-1 rounded-md bg-vermelho-claro p-2">
          {Array.from({ length: OFERTAS.cartela.selos }).map((_, i) => (
            <span key={i} className="h-3.5 w-3.5 rounded-full border-2 border-vermelho" />
          ))}
        </div>
      ) : (
        <Foto src={foto!} className="h-[72px] w-[72px] shrink-0 rounded-md" />
      )}
      <div className="min-w-0">
        <p className="text-[13px] font-semibold leading-snug">{titulo}</p>
        <p className="text-xs leading-snug text-cinza">{texto}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {etiquetas.map((e) => (
            <Pilula key={e}>{e}</Pilula>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- Tela 9: check-in no salão ----------

function FundoEscuro({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-full overflow-hidden bg-[#1c1412] text-white">
      <div className="absolute inset-0 scale-110 opacity-60 blur-xl">
        <Foto src={FOTOS.salao(200)} className="h-full w-full" />
      </div>
      <div className="absolute inset-0 bg-black/45" />
      <div className="relative">{children}</div>
    </div>
  );
}

const normalizar = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();

export function TelaCheckin({ concluir }: { concluir: () => void }) {
  const [folha, setFolha] = useState(false);
  const [palavra, setPalavra] = useState("");
  const [registro, setRegistro] = useState(false);
  const [ofertas, setOfertas] = useState(false);
  const [erro, setErro] = useState(false);
  const pronto = registro && palavra.trim().length > 0;

  function checkin() {
    if (normalizar(palavra) !== normalizar(PALAVRA_DO_DIA)) {
      setErro(true);
      return;
    }
    concluir();
  }

  return (
    <FundoEscuro>
      <div className="flex min-h-[760px] flex-col items-center px-6 pb-8 pt-12">
        <span className="self-end rounded-full bg-black/40 p-1.5" aria-label="Fechar">
          <X size={18} />
        </span>
        <p className="mt-2 text-xs text-white/70">Benefícios pra você</p>
        <p className="mt-1 text-center text-[15px] font-semibold leading-snug">
          Faça o check-in para ativar o benefício e aproveitar
        </p>

        <div className="ticket mt-5 w-full overflow-hidden rounded-2xl bg-white text-tinta" style={{ "--altura-furo": "196px" } as CSSProperties}>
          <Foto src={FOTOS.lasanha(330)} className="h-[140px]" />
          <div className="flex items-center gap-2 px-4 pt-3">
            <Logo tamanho={30} />
            <div className="text-[13px] leading-tight">
              <p className="font-semibold">{CANTINA.nome}</p>
              <p className="text-cinza">Mesa {CANTINA.mesa}</p>
            </div>
          </div>
          <div className="mx-4 mt-3 border-t border-dashed border-cinza-linha" />
          <div className="px-4 pb-4 pt-3">
            <p className="text-[17px] font-bold">{OFERTAS.doisPorUm.titulo}</p>
            <p className="text-[13px] text-cinza">
              {OFERTAS.doisPorUm.item} · + tiramisù de cortesia
            </p>
            <p className="mt-3 text-xs font-semibold">Recado da {CANTINA.nome}</p>
            <p className="text-xs leading-snug text-cinza">{TEXTOS_IA.recado}</p>
          </div>
        </div>

        <button onClick={() => setFolha(true)} className="mt-6 rounded-full bg-white px-8 py-2.5 text-sm font-semibold text-tinta">
          Continuar
        </button>
        <p className="mt-4 text-xs text-white/80">Ver as promoções</p>
      </div>

      {folha && (
        <div className="absolute inset-0 flex items-end bg-black/40">
          <div className="w-full rounded-t-3xl bg-white px-5 pb-6 pt-3 text-tinta">
            <span className="mx-auto block h-1 w-10 rounded-full bg-cinza-linha" />
            <p className="mt-4 text-center text-[17px] font-bold">Confirme seu check-in</p>
            <p className="text-center text-[13px] text-cinza">Peça a palavra do dia ao atendente</p>

            <input
              value={palavra}
              onChange={(e) => {
                setPalavra(e.target.value);
                setErro(false);
              }}
              placeholder="Palavra do dia"
              className={`mt-4 w-full rounded-lg border px-3 py-3 text-sm outline-none ${erro ? "border-vermelho" : "border-cinza-linha focus:border-tinta"}`}
            />
            {erro && <p className="mt-1 text-xs text-vermelho">A palavra não confere. Confira com o atendente.</p>}

            <label className="mt-4 flex items-start gap-2.5 text-[13px] leading-snug">
              <input type="checkbox" checked={registro} onChange={(e) => setRegistro(e.target.checked)} className="mt-0.5 h-4 w-4 accent-tinta" />
              <span>Registrar minha visita para usar o benefício</span>
            </label>
            <label className="mt-3 flex items-start gap-2.5 text-[13px] leading-snug">
              <input type="checkbox" checked={ofertas} onChange={(e) => setOfertas(e.target.checked)} className="mt-0.5 h-4 w-4 accent-tinta" />
              <span>
                Quero receber ofertas da {CANTINA.nome} <span className="text-cinza">(opcional)</span>
              </span>
            </label>

            <button
              onClick={checkin}
              disabled={!pronto}
              className="mt-5 w-full rounded-lg bg-preto py-3 text-sm font-semibold text-white disabled:bg-cinza-linha disabled:text-cinza-medio"
            >
              Check-in
            </button>
          </div>
        </div>
      )}
    </FundoEscuro>
  );
}

export function TelaSucesso({ verRecompensa }: { verRecompensa: () => void }) {
  return (
    <FundoEscuro>
      <div className="flex min-h-[760px] flex-col items-center justify-center px-6 text-center">
        <div className="relative flex h-16 w-16 rotate-[-8deg] items-center justify-center rounded-2xl bg-vermelho shadow-lg">
          <Heart size={28} fill="white" className="text-white" />
          <span className="absolute -right-0 -top-0 h-4 w-4 rounded-bl-lg bg-[#ffb3ba]" />
        </div>
        <p className="mt-5 text-xs text-white/80">Check-in feito com sucesso</p>
        <p className="mt-1 text-xl font-bold">Você desbloqueou uma recompensa!</p>
        <button onClick={verRecompensa} className="mt-24 rounded-full bg-white px-8 py-2.5 text-sm font-semibold text-tinta">
          Ver recompensa
        </button>
      </div>
    </FundoEscuro>
  );
}

// ---------- Tela 10: Meus cupons e cartela ----------

export function TelaCupons({ voltar, usarCupom }: { voltar: () => void; usarCupom?: () => void }) {
  const [aberto, setAberto] = useState<string | null>(null);
  const selos = 1;
  return (
    <div className="relative min-h-full bg-white pb-8">
      <div className="flex items-center border-b border-cinza-linha px-4 pb-3 pt-12">
        <button onClick={voltar} aria-label="Voltar">
          <ChevronLeft size={22} />
        </button>
        <div className="flex-1 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide">Cupons</p>
          <p className="text-[11px] text-cinza">{CANTINA.nome}</p>
        </div>
        <span className="w-[22px]" />
      </div>

      <div className="m-3 space-y-3 rounded-xl bg-cinza-claro p-2.5">
        {CUPONS.map((c) => (
          <div key={c.codigo} className="overflow-hidden rounded-lg bg-white">
            <div className="flex gap-3 p-3">
              <Foto src={c.foto === "lasanha" ? FOTOS.lasanha(160) : FOTOS.tiramisu(160)} className="h-[78px] w-[78px] shrink-0 rounded-md" />
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-vermelho-claro px-2 py-0.5 text-[10px] font-semibold text-vermelho">
                  <Heart size={9} fill="currentColor" /> Só no Comer Fora
                </span>
                <p className="mt-1 text-sm font-semibold leading-snug">{c.titulo}</p>
                <p className="text-xs text-cinza">{c.detalhe}</p>
                <button onClick={() => {
                    setAberto(c.codigo);
                    usarCupom?.();
                  }} className="mt-2 rounded-md bg-cinza-claro px-3 py-1.5 text-xs font-semibold">
                  Usar agora
                </button>
              </div>
            </div>
            <div className="flex justify-between bg-[#fafafa] px-3 py-1.5 text-[11px] text-cinza">
              <span>Válido hoje até 23:00</span>
              <span>Código: {c.codigo}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mx-3 mt-5">
        <p className="text-[17px] font-bold">Sua cartela</p>
        <p className="text-[13px] text-cinza">
          {selos} de {OFERTAS.cartela.selos} selos · no último, ganhe um {OFERTAS.cartela.premio.toLowerCase()}
        </p>
        <div className="mt-3 flex items-center justify-between rounded-lg border border-cinza-linha p-4">
          {Array.from({ length: OFERTAS.cartela.selos }).map((_, i) => (
            <span
              key={i}
              className={`flex h-11 w-11 items-center justify-center rounded-full ${
                i < selos ? "rotate-[-8deg] bg-vermelho text-white" : "border-2 border-dashed border-cinza-linha text-cinza-medio"
              }`}
            >
              {i < selos ? <Heart size={18} fill="white" /> : i === OFERTAS.cartela.selos - 1 ? <Star size={16} /> : null}
            </span>
          ))}
        </div>
      </div>

      {aberto && (
        <div className="absolute inset-0 flex items-end bg-black/40" onClick={() => setAberto(null)}>
          <div className="w-full rounded-t-3xl bg-white px-5 pb-8 pt-3 text-center" onClick={(e) => e.stopPropagation()}>
            <span className="mx-auto block h-1 w-10 rounded-full bg-cinza-linha" />
            <p className="mt-4 text-[13px] text-cinza">Mostre o código ao atendente</p>
            <p className="mt-2 font-mono text-4xl font-bold tracking-[0.2em]">{aberto}</p>
            <p className="mt-2 text-xs text-cinza">Válido hoje até 23:00 · {CANTINA.nome}</p>
            <button onClick={() => setAberto(null)} className="mt-6 w-full rounded-lg bg-preto py-3 text-sm font-semibold text-white">
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import { Check, Clock, Heart, MapPin, Navigation, QrCode, Share, Sparkles, Store } from "lucide-react";
import {
  ArtePizzaria,
  BotaoVoltar,
  Celular,
  LinhaValor,
  LogoRestaurante,
  MapaDeCalor,
  Navegador,
  Selo,
  TopoAcompanhamento,
} from "./comum";
import {
  cliente,
  convite,
  economia,
  explicacaoIa,
  faixasOciosas,
  reais,
  regrasOk,
  restaurante,
  totalDelivery,
  totalSalao,
} from "@/lib/demo/moodboard";

function SeloComerFora() {
  return (
    <Selo cor="vermelho">
      <Heart size={11} fill="currentColor" /> Só no Comer Fora
    </Selo>
  );
}

export function ConviteA() {
  return (
    <Celular fundo="bg-cinza-claro">
      <TopoAcompanhamento />
      <div className="space-y-3 px-3 pb-6">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <ArtePizzaria className="h-16 w-16 shrink-0 rounded-xl" />
            <div className="min-w-0">
              <SeloComerFora />
              <p className="mt-1.5 font-semibold leading-snug">{cliente.nome}, que tal conhecer o salão?</p>
            </div>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-cinza">
            Você pede daqui toda semana e mora a {cliente.distanciaKm.toLocaleString("pt-BR")} km. Na terça e na quarta, das{" "}
            {convite.horaInicio}h às {convite.horaFim}h, o salão está tranquilo. Vá lá e ganhe{" "}
            <b className="text-tinta">{reais(convite.desconto)}</b>.
          </p>
          <div className="mt-3 flex gap-2">
            <span className="flex-1 rounded-lg bg-cinza-claro py-2.5 text-center text-sm font-medium">Agora não</span>
            <span className="flex-1 rounded-lg bg-preto py-2.5 text-center text-sm font-medium text-white">Ver convite</span>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-4 opacity-60 shadow-sm">
          <p className="text-sm font-medium">Populares no pós-pedido</p>
          <div className="mt-3 flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="h-16 flex-1 rounded-lg bg-cinza-claro" />
            ))}
          </div>
        </div>
      </div>
    </Celular>
  );
}

export function DetalheA() {
  return (
    <Celular>
      <div className="relative">
        <ArtePizzaria className="h-48 w-full" tamanho={56} />
        <div className="absolute inset-x-4 top-12 flex justify-between text-tinta">
          <span className="rounded-full bg-white/90">
            <BotaoVoltar />
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90">
            <Share size={16} />
          </span>
        </div>
      </div>
      <div className="relative -mt-6 rounded-t-3xl bg-white px-4 pb-28 pt-5">
        <p className="text-lg font-semibold">{restaurante.nome}</p>
        <p className="text-sm text-cinza">
          {cliente.distanciaKm.toLocaleString("pt-BR")} km · {restaurante.categoria} · {restaurante.preco}
        </p>
        <p className="mt-1 text-sm">
          <span className="font-medium text-verde">● Aberto agora</span> <span className="text-cinza">· 18:00-23:30</span>
        </p>
        <span className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-cinza-claro py-2.5 text-sm font-medium">
          Como chegar <Navigation size={14} />
        </span>

        <p className="mt-5 font-semibold">Seu convite</p>
        <div className="ticket mt-2 rounded-2xl border border-cinza-linha p-4" style={{ ["--altura-furo" as string]: "58%" }}>
          <SeloComerFora />
          <p className="mt-1.5 text-lg font-semibold">{reais(convite.desconto)} de desconto no salão</p>
          <p className="text-xs text-cinza">Pra usar no pedido da mesa</p>
          <div className="my-3 border-t border-dashed border-cinza-linha" />
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <span className="rounded-md bg-cinza-claro px-2 py-1">Terça e quarta</span>
            <span className="rounded-md bg-cinza-claro px-2 py-1">
              {convite.horaInicio}h às {convite.horaFim}h
            </span>
            <span className="rounded-md bg-cinza-claro px-2 py-1">Até {convite.validoAte}</span>
          </div>
        </div>

        <p className="mt-5 font-semibold">Resumo de valores</p>
        <div className="mt-2 space-y-1.5">
          <LinhaValor rotulo="Seu pedido de hoje no delivery" valor={reais(totalDelivery)} />
          <LinhaValor rotulo="O mesmo pedido no salão, com o convite" valor={reais(totalSalao)} />
          <LinhaValor rotulo="Você economiza" valor={reais(economia)} destaque verde />
        </div>

        <p className="mt-5 font-semibold">Como funciona</p>
        <ul className="mt-2 space-y-2 text-[13px] text-cinza">
          <li className="flex gap-2">
            <QrCode size={16} className="shrink-0 text-tinta" /> Faça check-in pelo QR da mesa
          </li>
          <li className="flex gap-2">
            <Clock size={16} className="shrink-0 text-tinta" /> Vale só nos dias e horários do convite
          </li>
          <li className="flex gap-2">
            <Check size={16} className="shrink-0 text-tinta" /> Um uso por pessoa
          </li>
        </ul>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex gap-2 border-t border-cinza-linha bg-white p-3 pb-6">
        <span className="flex-1 rounded-lg bg-cinza-claro py-3 text-center text-sm font-medium">Agora não</span>
        <span className="flex-1 rounded-lg bg-preto py-3 text-center text-sm font-medium text-white">Quero ir</span>
      </div>
    </Celular>
  );
}

export function CopilotoA() {
  return (
    <Navegador>
      <div className="flex h-full text-sm">
        <aside className="w-44 shrink-0 border-r border-cinza-linha bg-white p-4">
          <div className="flex items-center gap-2">
            <LogoRestaurante tamanho={30} />
            <p className="text-xs font-semibold leading-tight">Forno da Vila</p>
          </div>
          <nav className="mt-6 space-y-1 text-[13px]">
            {["Início", "Salão", "Copiloto", "Materiais", "Resultados"].map((item) => (
              <p key={item} className={`rounded-lg px-3 py-2 ${item === "Copiloto" ? "bg-vermelho-claro font-semibold text-vermelho" : "text-cinza"}`}>
                {item}
              </p>
            ))}
          </nav>
        </aside>
        <main className="flex-1 overflow-hidden bg-cinza-claro p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold">Copiloto do salão</p>
              <p className="text-xs text-cinza">Ocupação média das últimas 4 semanas</p>
            </div>
            <span className="flex items-center gap-1.5 rounded-lg bg-vermelho px-4 py-2 text-[13px] font-medium text-white">
              <Sparkles size={14} /> Analisar meu salão
            </span>
          </div>
          <div className="mt-4 rounded-2xl bg-white p-4">
            <MapaDeCalor compacto destaque={[{ dia: 1, horas: [18, 19] }, { dia: 2, horas: [18, 19] }]} />
            <p className="mt-2 flex gap-4 text-[11px] text-cinza">
              <span>
                <span className="mr-1 inline-block h-2 w-2 rounded-sm ring-1 ring-vermelho" />
                ocioso (abaixo de 40%)
              </span>
              <span>
                <span className="mr-1 inline-block h-2 w-2 rounded-sm bg-vermelho" />
                pico (75% ou mais)
              </span>
            </p>
          </div>
          <div className="mt-3 grid grid-cols-[1.1fr_1fr] gap-3">
            <div className="rounded-2xl bg-white p-4">
              <p className="flex items-center gap-1.5 text-[13px] font-semibold">
                <Sparkles size={14} className="text-roxo" /> Diagnóstico
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-cinza">{explicacaoIa}</p>
              <p className="mt-3 text-[13px] font-semibold">Campanha sugerida</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                {[
                  ["Dias", "Terça e quarta"],
                  ["Horário", "18h às 20h"],
                  ["Desconto", reais(convite.desconto)],
                  ["Validade", `${convite.validadeDias} dias`],
                  ["Limite por dia", `${convite.limiteDiario} convites`],
                  ["Faixas ociosas", `${faixasOciosas.length} encontradas`],
                ].map(([r, v]) => (
                  <label key={r} className="rounded-lg border border-cinza-linha px-2.5 py-1.5">
                    <span className="block text-[10px] text-cinza">{r}</span>
                    {v}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex flex-col rounded-2xl bg-white p-4">
              <p className="text-[13px] font-semibold">Regras da campanha</p>
              <ul className="mt-2 flex-1 space-y-2">
                {regrasOk.map((r) => (
                  <li key={r.texto} className="flex gap-2 text-xs">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-verde-icone text-white">
                      <Check size={10} strokeWidth={3} />
                    </span>
                    <span>
                      {r.texto}
                      <span className="block text-[11px] text-cinza">{r.detalhe}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <span className="mt-3 rounded-lg bg-preto py-2.5 text-center text-[13px] font-medium text-white">Aprovar campanha</span>
            </div>
          </div>
          <p className="mt-2 flex items-center gap-1 text-[11px] text-cinza">
            <Store size={12} /> {restaurante.clientesProximos} clientes de delivery a até 3 km · <MapPin size={12} /> Osasco
          </p>
        </main>
      </div>
    </Navegador>
  );
}

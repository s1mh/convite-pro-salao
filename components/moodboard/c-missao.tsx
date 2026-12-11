import { Award, Check, Lock, MapPin, QrCode, Sparkles, Trophy, X } from "lucide-react";
import { ArtePizzaria, Celular, LogoRestaurante, MapaDeCalor, Navegador, Selo, TopoAcompanhamento } from "./comum";
import { cliente, convite, explicacaoIa, reais, regrasOk, restaurante } from "@/lib/demo/moodboard";

const passos = [
  { titulo: "Aceite o convite", feito: true },
  { titulo: "1ª visita ao salão", premio: `${reais(convite.desconto)} de desconto`, feito: false },
  { titulo: "2ª visita", premio: "Selo Freguês da Casa", feito: false },
];

function Trilha({ claro = false }: { claro?: boolean }) {
  return (
    <div className="flex items-center">
      {passos.map((p, i) => (
        <div key={p.titulo} className="flex flex-1 items-center last:flex-none">
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
              p.feito ? "bg-verde-icone text-white" : claro ? "bg-white/15 text-white" : "bg-cinza-claro text-cinza"
            }`}
          >
            {p.feito ? <Check size={14} strokeWidth={3} /> : i + 1}
          </span>
          {i < passos.length - 1 && <span className={`mx-1 h-0.5 flex-1 ${p.feito ? "bg-verde-icone" : claro ? "bg-white/20" : "bg-cinza-linha"}`} />}
        </div>
      ))}
    </div>
  );
}

export function ConviteC() {
  return (
    <Celular fundo="bg-cinza-claro">
      <TopoAcompanhamento />
      <div className="px-3 pb-6">
        <div className="rounded-2xl bg-gradient-to-br from-[#2a0f12] to-[#5a141c] p-4 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold">Nova missão</span>
            <Trophy size={18} className="text-amarelo" />
          </div>
          <p className="mt-2 text-lg font-semibold leading-snug">Conheça o salão da {restaurante.nome.replace("Pizzaria ", "")}</p>
          <p className="mt-1 text-xs text-white/70">
            Você é cliente fiel do delivery. Na terça ou quarta, {convite.horaInicio}h às {convite.horaFim}h, vá até lá e ganhe{" "}
            {reais(convite.desconto)}.
          </p>
          <div className="mt-4">
            <Trilha claro />
            <div className="mt-1.5 flex justify-between text-[10px] text-white/60">
              <span>Aceitar</span>
              <span>1ª visita</span>
              <span>2ª visita</span>
            </div>
          </div>
          <span className="mt-4 block rounded-full bg-white py-2.5 text-center text-sm font-semibold text-tinta">Aceitar missão</span>
        </div>
      </div>
    </Celular>
  );
}

export function DetalheC() {
  return (
    <Celular fundo="bg-gradient-to-b from-[#3a1216] via-[#2a1014] to-[#120708]" escuro>
      <div className="flex justify-end px-4 pt-12">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white">
          <X size={18} />
        </span>
      </div>
      <p className="text-center text-sm text-white/60">Missão Comer Fora</p>
      <p className="mx-8 mt-1 text-center text-lg font-medium text-white">Complete as etapas e desbloqueie recompensas</p>

      <div className="ticket mx-6 mt-5 overflow-hidden rounded-3xl bg-white" style={{ ["--altura-furo" as string]: "38%" }}>
        <ArtePizzaria className="h-28 w-full" tamanho={40} />
        <div className="flex items-center gap-3 px-5 pt-4">
          <LogoRestaurante tamanho={36} />
          <div>
            <p className="text-sm font-semibold">{restaurante.nome}</p>
            <p className="text-xs text-cinza">{cliente.distanciaKm.toLocaleString("pt-BR")} km</p>
          </div>
        </div>
        <div className="space-y-3 px-5 pb-5 pt-6">
          {passos.map((p, i) => (
            <div key={p.titulo} className="flex items-center gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  p.feito ? "bg-verde-icone text-white" : i === 1 ? "bg-vermelho text-white" : "bg-cinza-claro text-cinza"
                }`}
              >
                {p.feito ? <Check size={16} strokeWidth={3} /> : i === 1 ? <QrCode size={16} /> : <Lock size={14} />}
              </span>
              <div className="flex-1">
                <p className={`text-sm font-medium ${i === 2 ? "text-cinza" : ""}`}>{p.titulo}</p>
                {p.premio && <p className="text-xs text-cinza">{p.premio}</p>}
                {i === 1 && (
                  <span className="mt-1 inline-block">
                    <Selo cor="verde">Ter e Qua · 18h-20h</Selo>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-white/60">Selos que você pode ganhar</p>
      <div className="mt-2 flex justify-center gap-3">
        {[
          ["Primeira mesa", "bg-vermelho"],
          ["Freguês da Casa", "bg-amarelo"],
          ["Explorador", "bg-white/20"],
        ].map(([t, c]) => (
          <div key={t} className="flex w-20 flex-col items-center gap-1">
            <span className={`flex h-12 w-12 items-center justify-center rounded-full ${c} text-white shadow-lg`}>
              <Award size={22} />
            </span>
            <span className="text-center text-[10px] text-white/70">{t}</span>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-6 w-48 rounded-full bg-white py-3 text-center text-sm font-semibold">Ir na terça</div>
    </Celular>
  );
}

export function CopilotoC() {
  const etapas = ["Analisar o salão", "Ajustar a campanha", "Aprovar", "Imprimir os QR das mesas"];
  return (
    <Navegador>
      <div className="flex h-full text-sm">
        <aside className="w-56 shrink-0 bg-[#1f0b0e] p-5 text-white">
          <div className="flex items-center gap-2">
            <LogoRestaurante tamanho={30} />
            <p className="text-xs font-semibold">Forno da Vila</p>
          </div>
          <p className="mt-6 text-xs text-white/60">Sua primeira campanha</p>
          <div className="mt-1 h-1.5 rounded-full bg-white/15">
            <div className="h-1.5 w-1/4 rounded-full bg-amarelo" />
          </div>
          <ol className="mt-5 space-y-4">
            {etapas.map((e, i) => (
              <li key={e} className="flex items-center gap-3 text-[13px]">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    i === 0 ? "bg-verde-icone" : i === 1 ? "bg-amarelo text-tinta" : "bg-white/15 text-white/60"
                  }`}
                >
                  {i === 0 ? <Check size={12} strokeWidth={3} /> : i + 1}
                </span>
                <span className={i > 1 ? "text-white/50" : ""}>{e}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8 rounded-xl bg-white/10 p-3 text-xs text-white/80">
            <Trophy size={16} className="mb-1 text-amarelo" />
            Quando a campanha for aprovada, o salão ganha o selo <b>Parceiro do Bairro</b> no app.
          </div>
        </aside>
        <main className="flex-1 overflow-hidden bg-[#faf7f5] p-6">
          <p className="text-xs font-medium text-cinza">Etapa 2 de 4</p>
          <p className="text-xl font-semibold">Ajuste a campanha sugerida</p>
          <div className="mt-4 flex gap-3 rounded-2xl bg-white p-4 shadow-sm">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-roxo-claro text-roxo">
              <Sparkles size={16} />
            </span>
            <p className="text-[13px] leading-relaxed text-cinza">{explicacaoIa}</p>
          </div>
          <div className="mt-4 grid grid-cols-[1fr_1.25fr] gap-4">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <p className="text-[13px] font-semibold">Missão que seus clientes vão ver</p>
              <div className="mt-3 space-y-2 text-[13px]">
                {[
                  ["1ª visita", `${reais(convite.desconto)} de desconto`],
                  ["Quando", "Terça e quarta, 18h às 20h"],
                  ["Por quanto tempo", `${convite.validadeDias} dias`],
                  ["Convites por dia", `até ${convite.limiteDiario}`],
                ].map(([r, v]) => (
                  <p key={r} className="flex justify-between rounded-lg border border-cinza-linha px-3 py-2">
                    <span className="text-cinza">{r}</span>
                    <b>{v}</b>
                  </p>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-cinza">
                <MapPin size={11} className="inline" /> {restaurante.clientesProximos} clientes de delivery a até 3 km podem receber
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <p className="mb-2 text-[13px] font-semibold">Ocupação</p>
              <MapaDeCalor compacto destaque={[{ dia: 1, horas: [18, 19] }, { dia: 2, horas: [18, 19] }]} />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {regrasOk.map((r) => (
              <Selo key={r.texto} cor="verde">
                <Check size={11} strokeWidth={3} /> {r.texto}
              </Selo>
            ))}
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <span className="rounded-lg bg-white px-5 py-2.5 text-[13px] font-medium shadow-sm">Voltar</span>
            <span className="rounded-lg bg-preto px-5 py-2.5 text-[13px] font-medium text-white">Aprovar e seguir</span>
          </div>
        </main>
      </div>
    </Navegador>
  );
}

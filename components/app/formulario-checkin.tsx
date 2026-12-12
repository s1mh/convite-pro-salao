"use client";
// Formulário do check-in: dois consentimentos separados (6.7) e o resultado (6.5).
import { Check, Clock, Info } from "lucide-react";
import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { fazerCheckin } from "@/app/acoes";
import type { RespostaCheckin } from "@/lib/servidor/checkin";
import { BotaoRecomecar } from "@/components/demo/botao-recomecar";
import { Foto, SoNoComerFora } from "./pecas";

type Props = {
  mesaId: string;
  token: string;
  textos: { versao: string; registroVisita: string; marketing: string };
  convite: { resumo: string; quando: string } | null;
  palavraDemo: string | null; // null: o restaurante não usa a palavra do dia
};

export function FormularioCheckin({ mesaId, token, textos, convite, palavraDemo }: Props) {
  const [resposta, enviar, enviando] = useActionState<RespostaCheckin | null, FormData>(fazerCheckin, null);
  const [registro, setRegistro] = useState(false);
  const [palavra, setPalavra] = useState("");
  const precisaPalavra = palavraDemo !== null;

  if (resposta?.ok) return <Resultado r={resposta} />;

  return (
    <form
      // Envia sem deixar o React limpar o formulário: se a palavra estiver errada,
      // a pessoa corrige só ela, sem marcar o consentimento de novo.
      onSubmit={(ev) => {
        ev.preventDefault();
        const dados = new FormData(ev.currentTarget);
        startTransition(() => enviar(dados));
      }}
      className="mt-6 space-y-5"
    >
      <input type="hidden" name="mesaId" value={mesaId} />
      <input type="hidden" name="token" value={token} />

      {convite ? (
        <div className="rounded-2xl border border-cinza-linha p-3">
          <SoNoComerFora />
          <p className="mt-1 text-sm font-semibold">Seu convite: {convite.resumo}</p>
          <p className="text-[11px] text-cinza">Vale {convite.quando}</p>
        </div>
      ) : (
        <p className="text-sm text-cinza">Faça o check-in pra registrar sua visita.</p>
      )}

      {precisaPalavra && (
        <div>
          <label htmlFor="palavra" className="font-semibold">
            Palavra do dia
          </label>
          <p className="text-[13px] text-cinza">Peça ao atendente. Ela confirma que você está no salão.</p>
          <input
            id="palavra"
            name="palavra"
            value={palavra}
            onChange={(e) => setPalavra(e.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            maxLength={40}
            placeholder="Digite a palavra"
            className="mt-2 w-full rounded-xl border border-cinza-linha px-3 py-2.5 text-sm outline-none focus:border-tinta"
          />
          <button type="button" onClick={() => setPalavra(palavraDemo)} className="mt-2 w-full rounded-lg border border-dashed border-tinta py-2 text-xs font-medium">
            Demo: o atendente disse &ldquo;{palavraDemo}&rdquo;. Preencher
          </button>
        </div>
      )}

      <div>
        <p className="font-semibold">Fazer check-in</p>
        <div className="mt-2 space-y-3 text-[13px]">
          <label className="flex gap-3 rounded-xl bg-cinza-claro p-3">
            <input type="checkbox" name="registroVisita" checked={registro} onChange={(e) => setRegistro(e.target.checked)} className="mt-0.5 h-4 w-4 accent-preto" />
            <span>
              {textos.registroVisita} <span className="text-cinza">(obrigatório)</span>
            </span>
          </label>
          <label className="flex gap-3 rounded-xl bg-cinza-claro p-3">
            <input type="checkbox" name="marketing" className="mt-0.5 h-4 w-4 accent-preto" />
            <span>{textos.marketing}</span>
          </label>
          <p className="text-[11px] text-cinza">O desconto não depende das ofertas. Termos versão {textos.versao}.</p>
        </div>
      </div>

      {resposta && !resposta.ok && <p className="rounded-lg bg-vermelho-claro p-3 text-sm text-vermelho">{resposta.erro}</p>}

      <button
        type="submit"
        disabled={enviando || !registro || (precisaPalavra && !palavra.trim())}
        className="w-full rounded-lg bg-preto py-3 text-sm font-medium text-white disabled:opacity-60"
      >
        {enviando ? "Fazendo check-in..." : "Fazer check-in"}
      </button>
    </form>
  );
}

function Resultado({ r }: { r: Extract<RespostaCheckin, { ok: true }> }) {
  const { resultado } = r;
  return (
    <div className="mt-8 space-y-5">
      <div className="flex flex-col items-center text-center">
        <span className={`flex h-14 w-14 items-center justify-center rounded-full ${resultado.aplicarDesconto ? "bg-verde-icone" : "bg-cinza-claro"}`}>
          {resultado.aplicarDesconto ? <Check size={28} className="text-white" /> : resultado.motivo === "fora_do_horario" ? <Clock size={26} /> : <Check size={26} />}
        </span>
        <p className="mt-3 text-lg font-semibold">{resultado.aplicarDesconto ? "Check-in feito!" : "Visita registrada"}</p>
        <p className="text-sm text-cinza">
          {r.restaurante} · Mesa {r.mesa}
        </p>
      </div>

      {resultado.aplicarDesconto ? (
        <div className="rounded-2xl bg-verde-claro p-4 text-center">
          <p className="text-2xl font-bold text-verde">- R$ {r.desconto}</p>
          <p className="mt-1 text-sm text-verde">de desconto aplicado na sua conta</p>
          <p className="mt-2 text-[11px] text-verde/80">Mostre esta tela ao atendente na hora de pagar.</p>
        </div>
      ) : (
        <div className="flex gap-2 rounded-xl bg-cinza-claro p-3 text-sm">
          <Info size={16} className="mt-0.5 shrink-0 text-cinza" />
          <p>{resultado.mensagem}</p>
        </div>
      )}

      {r.conviteDeVolta && (
        <div className="rounded-2xl border border-cinza-linha p-4">
          <div className="flex items-start gap-3">
            <Foto className="h-14 w-14 shrink-0 rounded-xl" largura={56} />
            <div>
              <SoNoComerFora />
              <p className="mt-1 font-semibold leading-snug">{r.conviteDeVolta.titulo}</p>
            </div>
          </div>
          <p className="mt-2 text-[13px] text-cinza">{r.conviteDeVolta.texto}</p>
          <Link href={`/cliente/convite/${r.conviteDeVolta.id}`} className="mt-3 block rounded-lg bg-preto py-2.5 text-center text-sm font-medium text-white">
            Ver convite
          </Link>
        </div>
      )}

      <Link href="/restaurante" className="block rounded-lg border border-dashed border-tinta py-2.5 text-center text-xs font-medium">
        Demo: ver a visita no painel da Dona Márcia
      </Link>
      <BotaoRecomecar
        rotulo="Demo: recomeçar do zero e ver o convite de novo"
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-cinza-linha py-2.5 text-xs text-cinza"
      />
    </div>
  );
}

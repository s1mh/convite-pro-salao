"use client";
// Folha de confirmação do check-in: palavra do dia (se o restaurante usa) e os dois
// consentimentos separados, nenhum pré-marcado (6.7). O benefício não depende do segundo.
import { startTransition, useActionState, useState } from "react";
import { fazerCheckin, type EstadoCheckin } from "@/app/app/acoes";

type Props = {
  restaurante: string;
  nomeRestaurante: string;
  porta: "qr_mesa" | "botao_app";
  mesa?: string;
  token?: string;
  usaPalavra: boolean;
  textoRegistro: string;
  textoMarketing: string;
};

export function FormularioCheckin(p: Props) {
  const [aberta, setAberta] = useState(false);
  const [estado, acao, enviando] = useActionState<EstadoCheckin, FormData>(fazerCheckin, null);
  const [palavra, setPalavra] = useState("");
  const [registro, setRegistro] = useState(false);
  const [editouDepois, setEditouDepois] = useState(-1);
  const pronto = registro && (!p.usaPalavra || palavra.trim().length > 0);
  // Erro de "longe" (GPS) não depende do que foi digitado: aparece fora da folha.
  const erro = estado && editouDepois !== estado.vez ? estado : null;

  return (
    <>
      <button onClick={() => setAberta(true)} className="mt-8 rounded-full bg-white px-8 py-2.5 text-sm font-semibold text-tinta">
        Fazer check-in
      </button>
      {erro && !aberta && <p className="mt-3 max-w-[280px] text-center text-xs text-white">{erro.erro}</p>}

      {aberta && (
        <div className="absolute inset-0 z-30 flex items-end bg-black/40" onClick={() => setAberta(false)}>
          <form
            // Envia sem o reset automático do React, que desmarcaria as caixas depois de uma recusa.
            onSubmit={(e) => {
              e.preventDefault();
              const dados = new FormData(e.currentTarget);
              startTransition(() => acao(dados));
            }}
            onClick={(e) => e.stopPropagation()} className="w-full rounded-t-3xl bg-white px-5 pb-6 pt-3 text-tinta">
            <input type="hidden" name="restaurante" value={p.restaurante} />
            <input type="hidden" name="porta" value={p.porta} />
            {p.mesa && <input type="hidden" name="mesa" value={p.mesa} />}
            {p.token && <input type="hidden" name="t" value={p.token} />}
            <span className="mx-auto block h-1 w-10 rounded-full bg-cinza-linha" />
            <p className="mt-4 text-center text-[17px] font-bold">Confirme seu check-in</p>
            {p.usaPalavra && (
              <>
                <p className="text-center text-[13px] text-cinza">Peça a palavra do dia ao atendente</p>
                <input
                  name="palavra"
                  value={palavra}
                  onChange={(e) => {
                    setPalavra(e.target.value);
                    if (estado) setEditouDepois(estado.vez);
                  }}
                  placeholder="Palavra do dia"
                  autoComplete="off"
                  className={`mt-4 w-full rounded-lg border px-3 py-3 text-sm outline-none ${erro ? "border-vermelho" : "border-cinza-linha focus:border-tinta"}`}
                />
              </>
            )}
            {erro && <p className="mt-1 text-xs text-vermelho">{erro.erro}</p>}

            <label className="mt-4 flex items-start gap-2.5 text-[13px] leading-snug">
              <input type="checkbox" name="registro" checked={registro} onChange={(e) => setRegistro(e.target.checked)} className="mt-0.5 h-4 w-4 accent-tinta" />
              <span>{p.textoRegistro}</span>
            </label>
            <label className="mt-3 flex items-start gap-2.5 text-[13px] leading-snug">
              <input type="checkbox" name="marketing" className="mt-0.5 h-4 w-4 accent-tinta" />
              <span>{p.textoMarketing}</span>
            </label>
            <Enviar pronto={pronto} pending={enviando} />
          </form>
        </div>
      )}
    </>
  );
}

function Enviar({ pronto, pending }: { pronto: boolean; pending: boolean }) {
  return (
    <button
      disabled={!pronto || pending}
      className="mt-5 w-full rounded-lg bg-preto py-3 text-sm font-semibold text-white disabled:bg-cinza-linha disabled:text-cinza-medio"
    >
      {pending ? "Fazendo check-in..." : "Fazer check-in"}
    </button>
  );
}

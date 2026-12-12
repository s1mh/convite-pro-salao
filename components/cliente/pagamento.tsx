"use client";
// Tela 5: entrega e pagamento, a folha "Revise o seu pedido" e a tela 6 (carregando).
import { Bike, MapPin, Receipt, Ticket, Wallet, Zap } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { fazerPedido } from "@/app/app/acoes";
import { centavos } from "@/lib/formato";

type Props = {
  loja: string;
  item: string;
  qtd: number;
  nomeLoja: string;
  endereco: string;
  subtotal: number;
  taxaEntrega: number;
  taxaServico: number;
  tempo: string;
  voltar: string;
};

const RAPIDA = 4; // a entrega rápida custa R$ 4 a mais

export function Pagamento(p: Props) {
  const [entrega, setEntrega] = useState<"padrao" | "rapida">("padrao");
  const [revisar, setRevisar] = useState(false);
  const taxa = p.taxaEntrega + (entrega === "rapida" ? RAPIDA : 0);
  const total = p.subtotal + taxa + p.taxaServico;
  const [rua, complemento] = p.endereco.split(" · ");

  return (
    <div className="relative flex min-h-full flex-col bg-white">
      <div className="sticky top-0 z-20 flex items-center bg-white px-3 pb-3 pt-3 sm:pt-12">
        <Link href={p.voltar} className="w-16 text-[13px] font-semibold text-vermelho">
          Voltar
        </Link>
        <p className="flex-1 text-center text-[13px] font-semibold uppercase tracking-wide">Finalizar pedido</p>
        <span className="w-16" />
      </div>
      <div className="flex-1 px-4">
        <p className="text-[15px] font-bold">Entregar no endereço</p>
        <div className="mt-2 flex items-center gap-3 rounded-lg border border-cinza-linha p-3 text-[13px]">
          <MapPin size={18} />
          <div className="flex-1">
            <p className="font-semibold">{rua}</p>
            <p className="text-cinza">{complemento ?? "Osasco - SP"}</p>
          </div>
          <span className="font-semibold text-vermelho">Trocar</span>
        </div>

        <p className="mt-5 text-[15px] font-bold">Opções de entrega</p>
        <div className="mt-2 grid gap-2">
          {(
            [
              ["padrao", "Padrão", `Hoje, ${p.tempo}`, p.taxaEntrega, Bike],
              ["rapida", "Rápida", "Hoje, 25-35 min", p.taxaEntrega + RAPIDA, Zap],
            ] as const
          ).map(([id, nome, quando, preco, Icone]) => (
            <button
              key={id}
              onClick={() => setEntrega(id)}
              className={`flex items-center gap-3 rounded-lg border p-3 text-left text-[13px] ${entrega === id ? "border-tinta" : "border-cinza-linha"}`}
            >
              <Icone size={18} />
              <div className="flex-1">
                <p className="font-semibold">{nome}</p>
                <p className="text-cinza">{quando}</p>
              </div>
              <span>{centavos(preco)}</span>
              <span className={`h-5 w-5 rounded-full border-2 ${entrega === id ? "border-[6px] border-vermelho" : "border-cinza-linha"}`} />
            </button>
          ))}
        </div>

        <p className="mt-5 text-[15px] font-bold">Pagamento pelo app</p>
        <div className="mt-2 flex items-center gap-3 rounded-lg border border-tinta p-3 text-[13px]">
          <Wallet size={18} />
          <p className="flex-1 font-semibold">Pix</p>
          <span className="h-5 w-5 rounded-full border-[6px] border-vermelho" />
        </div>

        <p className="mt-5 text-[15px] font-bold">Resumo de valores</p>
        <div className="mt-2 space-y-1.5 text-[13px] text-cinza">
          <p className="flex justify-between">
            <span>Subtotal</span>
            <span>{centavos(p.subtotal)}</span>
          </p>
          <p className="flex justify-between">
            <span>Taxa de entrega</span>
            <span>{centavos(taxa)}</span>
          </p>
          <p className="flex justify-between">
            <span>Taxa de serviço</span>
            <span>{centavos(p.taxaServico)}</span>
          </p>
          <p className="flex justify-between pt-1 font-bold text-tinta">
            <span>Total</span>
            <span>{centavos(total)}</span>
          </p>
        </div>
      </div>
      <div className="sticky bottom-0 mt-6 border-t border-cinza-linha bg-white p-3">
        <button onClick={() => setRevisar(true)} className="w-full rounded-lg bg-vermelho py-3 text-sm font-semibold text-white">
          Revisar pedido · {centavos(total)}
        </button>
      </div>

      {revisar && (
        <div className="absolute inset-0 z-30 flex items-end bg-black/40">
          <form action={fazerPedido} className="w-full rounded-t-3xl bg-white px-5 pb-6 pt-3">
            <input type="hidden" name="loja" value={p.loja} />
            <input type="hidden" name="item" value={p.item} />
            <input type="hidden" name="qtd" value={p.qtd} />
            <input type="hidden" name="entrega" value={entrega} />
            <span className="mx-auto block h-1 w-10 rounded-full bg-cinza-linha" />
            <p className="mt-4 text-[17px] font-bold">Revise o seu pedido</p>
            <ul className="mt-3 divide-y divide-cinza-linha text-[13px]">
              <li className="flex items-center gap-3 py-3">
                <Bike size={18} /> <span className="flex-1">Entrega {entrega === "padrao" ? "Padrão" : "Rápida"}</span>
                <span className="text-cinza">{entrega === "padrao" ? p.tempo : "25-35 min"}</span>
              </li>
              <li className="flex items-center gap-3 py-3">
                <MapPin size={18} /> <span className="flex-1">{rua}</span>
              </li>
              <li className="flex items-center gap-3 py-3">
                <Ticket size={18} /> <span className="flex-1 text-cinza">Sem cupom</span>
              </li>
              <li className="flex items-center gap-3 py-3">
                <Receipt size={18} /> <span className="flex-1">Pix</span>
                <b>{centavos(total)}</b>
              </li>
            </ul>
            <BotaoFazerPedido />
            <button type="button" onClick={() => setRevisar(false)} className="mt-3 w-full text-center text-[13px] font-semibold text-vermelho">
              Alterar pedido
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// Tela 6: enquanto o servidor grava o pedido e decide o convite.
function BotaoFazerPedido() {
  const { pending } = useFormStatus();
  return (
    <>
      <button disabled={pending} className="mt-4 w-full rounded-lg bg-vermelho py-3 text-sm font-semibold text-white">
        Fazer pedido
      </button>
      {pending && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-10 text-center sm:absolute">
          <div className="h-1 w-40 overflow-hidden rounded-full bg-cinza-linha">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-verde-icone" />
          </div>
          <p className="mt-6 text-[15px] font-semibold">Revisando os itens do pedido na velocidade da luz...</p>
          <p className="mt-1 text-[13px] text-cinza">Por favor, aguarde</p>
        </div>
      )}
    </>
  );
}

import { ChefHat, QrCode, Smartphone } from "lucide-react";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Carregando } from "@/components/app/pecas";
import { FormRelogio } from "@/components/app/moldura";
import { BotaoRecomecar } from "@/components/demo/botao-recomecar";
import { BotoesDados } from "@/components/demo/botoes-dados";
import { PainelResultados } from "@/components/restaurante/painel-resultados";
import { Cartao } from "@/components/restaurante/pecas";
import { dataCurta, horaMinuto, siglaDia } from "@/lib/formato";
import { REGRAS } from "@/lib/regras/config";
import { momentoLocal } from "@/lib/regras/horario";
import { caminhoCheckin } from "@/lib/regras/qr";
import { MESA_DEMO } from "@/lib/servidor/demo";
import { agora, relogioSimulado } from "@/lib/servidor/relogio";
import { carregarResultados } from "@/lib/servidor/simulacao";

export default function PaginaDemo() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/" className="text-sm text-cinza underline">
            Início
          </Link>
          <h1 className="mt-1 text-2xl font-semibold">Modo demo</h1>
          <p className="mt-0.5 text-sm text-cinza">Escolha quem você quer ser, mude a hora da demo e gere 4 semanas de resultados simulados.</p>
        </div>
      </div>
      <Suspense fallback={<Carregando />}>
        <Conteudo />
      </Suspense>
    </main>
  );
}

async function Conteudo() {
  const [momento, simulado] = await Promise.all([agora(), relogioSimulado()]);
  await io();
  const r = await carregarResultados(new Date()); // resultados na hora real
  const { dia } = momentoLocal(momento);
  const c = REGRAS.simulador;

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <Persona
          href="/cliente"
          icone={<Smartphone size={20} />}
          nome="Lucas, cliente"
          texto="Pede pizza da Forno da Vila toda semana e mora a 1,2 km. Faça um pedido e veja o convite."
        />
        <Persona
          href="/restaurante"
          icone={<ChefHat size={20} />}
          nome="Dona Márcia, dona da Forno da Vila"
          texto="Vê o salão vazio, pede a análise ao copiloto, aprova a campanha e acompanha os resultados."
        />
        <Persona
          href={caminhoCheckin(MESA_DEMO, process.env.QR_SECRET!)}
          icone={<QrCode size={20} />}
          nome="QR da mesa 7"
          texto="Abre o check-in pelo QR no mesmo navegador, sem precisar de celular."
        />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Cartao>
          <p className="font-semibold">Relógio da demo</p>
          <p className="mb-3 text-xs text-cinza">
            Agora na demo: {siglaDia(dia)} {dataCurta(momento)}, {horaMinuto(momento)} {simulado ? "(simulado)" : "(hora real)"}. Para testar o desconto, escolha uma terça às 19h.
          </p>
          <FormRelogio momento={momento} simulado={!!simulado} />
          <div className="mt-4 border-t border-cinza-linha pt-3">
            <p className="text-xs text-cinza">Quer ver o convite de novo? Volte o seu Lucas ao começo. Só os seus testes são apagados; o dos outros avaliadores fica.</p>
            <BotaoRecomecar className="mt-2 flex items-center gap-1.5 rounded-lg border border-tinta px-3 py-1.5 text-xs font-medium" />
          </div>
        </Cartao>
        <Cartao>
          <p className="font-semibold">Dados</p>
          <p className="mb-3 text-xs text-cinza">
            O simulador passa os pedidos das últimas {c.semanas} semanas pelas mesmas regras do produto e sorteia o resto: {Math.round(c.taxaAceite * 100)}% salvam o convite,{" "}
            {Math.round(c.taxaVisita * 100)}% de quem salvou visita, {Math.round(c.taxaEspontanea * 100)}% visitam sem convite. Tudo fica marcado como simulado.
          </p>
          <BotoesDados />
        </Cartao>
      </div>

      <div className="mb-4 mt-10">
        <h2 className="text-xl font-semibold">Visão iFood</h2>
        <p className="text-sm text-cinza">Todos os restaurantes com salão, últimas {r.dias / 7} semanas.</p>
      </div>
      <PainelResultados r={r} visaoIfood />
    </>
  );
}

function Persona({ href, icone, nome, texto }: { href: string; icone: ReactNode; nome: string; texto: string }) {
  return (
    <Link href={href} className="block rounded-xl border border-cinza-linha bg-white p-5 hover:border-tinta">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-vermelho-claro text-vermelho">{icone}</span>
      <p className="mt-3 font-semibold">{nome}</p>
      <p className="mt-1 text-sm text-cinza">{texto}</p>
    </Link>
  );
}

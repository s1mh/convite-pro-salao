// npm run seed: apaga tudo e recria os dados fictícios no Supabase.
// Precisa de NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local.
import { createClient } from "@supabase/supabase-js";
import { gerarDados } from "./dados";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !chave) {
  console.error("Faltam NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY no .env.local.");
  process.exit(1);
}
// O seed não usa tempo real. O Node 20 não tem WebSocket nativo e o cliente
// exige um, então passamos um transporte vazio que nunca é usado.
class SemTempoReal {}
const db = createClient(url, chave, {
  auth: { persistSession: false },
  realtime: { transport: SemTempoReal as never },
});

async function inserir(tabela: string, linhas: object[], lote = 500) {
  for (let i = 0; i < linhas.length; i += lote) {
    const { error } = await db.from(tabela).insert(linhas.slice(i, i + lote));
    if (error) throw new Error(`${tabela}: ${error.message}`);
  }
  console.log(`  ${tabela}: ${linhas.length} linhas`);
}

async function main() {
  const dados = gerarDados(new Date());

  console.log("Apagando dados antigos...");
  const { error } = await db.rpc("limpar_dados");
  if (error) throw new Error(`limpar_dados: ${error.message}`);

  console.log("Inserindo dados fictícios...");
  await inserir("restaurants", dados.restaurantes);
  await inserir("menu_items", dados.cardapio);
  await inserir("tables", dados.mesas);
  await inserir("occupancy", dados.ocupacao);
  await inserir("customers", dados.clientes);
  await inserir("delivery_orders", dados.pedidos);
  await inserir("campaigns", dados.campanhas);
  await inserir("checkins", dados.checkins);
  await inserir("stamp_cards", dados.cartelas);
  await inserir("stamps", dados.selos);
  await inserir("benefit_uses", dados.usos);
  console.log("Pronto.");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});

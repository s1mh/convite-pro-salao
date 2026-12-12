// Conexão com o Supabase usando a chave secreta. Só roda no servidor.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// O produto não usa tempo real. O Node 20 não tem WebSocket nativo e o cliente
// exige um, então passamos um transporte vazio que nunca é usado.
class SemTempoReal {}

// Sem tipos gerados do esquema: cada consulta em dados.ts declara o tipo que devolve.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let cliente: SupabaseClient<any> | null = null;

export function db() {
  if (cliente) return cliente;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) throw new Error("Faltam NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY.");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cliente = createClient<any>(url, chave, {
    auth: { persistSession: false },
    realtime: { transport: SemTempoReal as never },
  });
  return cliente;
}

// Lança um erro legível se a consulta falhou.
export function ou<T>(resultado: { data: T | null; error: { message: string } | null }, contexto: string): T {
  if (resultado.error) throw new Error(`${contexto}: ${resultado.error.message}`);
  return resultado.data as T;
}

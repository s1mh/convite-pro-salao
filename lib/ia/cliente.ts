// Conexão com o Claude pelo AI Gateway da Vercel. Só roda no servidor.
// O Gateway aceita o mesmo formato da API da Anthropic, então usamos o SDK oficial
// e só mudamos o endereço e a chave.
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { getVercelOidcToken } from "@vercel/oidc";

export const MODELO = process.env.AI_MODEL || "anthropic/claude-sonnet-5.5";

export async function clienteIA() {
  // No computador: AI_GATEWAY_API_KEY. Na Vercel: token OIDC automático do projeto.
  const chave = process.env.AI_GATEWAY_API_KEY || (await getVercelOidcToken().catch(() => ""));
  if (!chave) throw new SemChaveIA();
  // maxRetries 0: a nova tentativa é nossa (seção 7), com o motivo do erro.
  return new Anthropic({ apiKey: chave, baseURL: "https://ai-gateway.vercel.sh", timeout: 25_000, maxRetries: 0 });
}

export class SemChaveIA extends Error {
  constructor() {
    super("Sem chave do AI Gateway (AI_GATEWAY_API_KEY).");
  }
}

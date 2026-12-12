// Lê os prompts versionados de prompts/<nome>.<versao>.md.
// Cada arquivo tem uma seção "## Sistema" e uma "## Mensagem" (com campos {{assim}}).
import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

export type Prompt = { nome: string; versao: string; sistema: string; mensagem: string };

const cache = new Map<string, Prompt>();

export function carregarPrompt(nome: string, versao: string): Prompt {
  const chave = `${nome}.${versao}`;
  const salvo = cache.get(chave);
  if (salvo) return salvo;
  const texto = readFileSync(path.join(process.cwd(), "prompts", `${chave}.md`), "utf8");
  const partes = texto.split(/^## (Sistema|Mensagem)\s*$/m);
  const secao = (titulo: string) => {
    const i = partes.indexOf(titulo);
    if (i < 0) throw new Error(`Prompt ${chave} sem a seção ${titulo}`);
    return partes[i + 1].trim().replace(/^```\w*\n?|\n?```$/g, "").trim();
  };
  const prompt = { nome, versao, sistema: secao("Sistema"), mensagem: secao("Mensagem") };
  cache.set(chave, prompt);
  return prompt;
}

export function preencher(modelo: string, campos: Record<string, string | number>) {
  return modelo.replace(/\{\{(\w+)\}\}/g, (_, campo: string) => {
    if (!(campo in campos)) throw new Error(`Campo {{${campo}}} sem valor`);
    return String(campos[campo]);
  });
}

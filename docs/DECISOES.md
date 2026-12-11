# Decisões

Registro das decisões importantes do projeto: data, o que foi decidido e por quê.

---

## 11/12/2026: repositório git próprio para o case

**Decisão:** criar um repositório git dentro de `case-ifood/`, com a branch `main`.
**Por quê:** a pasta estava dentro de um repositório git que cobre toda a pasta pessoal do Samuel (sem commits). Commitar ali misturaria o case com arquivos pessoais. Um repositório próprio também facilita publicar no GitHub e ligar na Vercel depois.

## 11/12/2026: Next.js 16 com Tailwind 4

**Decisão:** usar a versão que o `create-next-app` instala hoje: Next.js 16.5.1, React 19.3, Tailwind CSS 4.3, TypeScript, App Router, sem pasta `src/`, alias `@/*`.
**Por quê:** segue a stack da seção 5. A versão atual muda algumas convenções em relação a versões antigas; o arquivo `AGENTS.md` gerado pelo Next aponta para a documentação local em `node_modules/next/dist/docs/`, que será consultada antes de escrever código.

## 11/12/2026: material de referência fora do repositório

**Decisão:** mover a pasta `prints/` para `referencias/prints/` e ignorar `referencias/` inteira no git.
**Por quê:** o CLAUDE.md espera os prints nesse lugar, e o material tem dados reais (CPF, nome, endereço, marcas de restaurantes) que não podem ir para um repositório público.

## 11/12/2026: `.env.example` versionado

**Decisão:** o `.gitignore` padrão do Next ignora todos os arquivos `.env*`; foi adicionada a exceção `!.env.example`.
**Por quê:** o `.env.example` (sem valores) precisa estar no repositório para quem clonar saber quais variáveis preencher. Os `.env` com valores reais continuam ignorados.

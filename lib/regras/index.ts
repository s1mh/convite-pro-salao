export { REGRAS } from "./config";
export * from "./tipos";
export * from "./horario";
export * from "./margem";
export * from "./comparacao";
export * from "./distancia";
export * from "./elegibilidade";
export * from "./beneficios";
export * from "./grupo";
export * from "./consentimento";
// qr.ts usa node:crypto e só roda no servidor: importe direto de "@/lib/regras/qr".
export * from "./campanha";

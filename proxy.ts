// Dá a cada visitante um id próprio, guardado num cookie. Com ele, cada avaliador
// tem a sua cópia do Lucas (lib/servidor/visitante.ts) e o seu limite de chamadas.
import { NextResponse, type NextRequest } from "next/server";

const COOKIE_VISITANTE = "visitante";

export function proxy(request: NextRequest) {
  if (/^[a-z0-9]{16}$/.test(request.cookies.get(COOKIE_VISITANTE)?.value ?? "")) return NextResponse.next();
  const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
  // Coloca o cookie já neste pedido (para a página ver) e na resposta (para os próximos).
  request.cookies.set(COOKIE_VISITANTE, id);
  const resposta = NextResponse.next({ request: { headers: request.headers } });
  resposta.cookies.set(COOKIE_VISITANTE, id, { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 30 });
  return resposta;
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};

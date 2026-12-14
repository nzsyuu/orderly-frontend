import { type NextRequest, NextResponse } from "next/server";

// Cookie HTTP-only do JWT emitido pela instance-burguer (:8080). O nome
// exato pode variar entre versões do backend, então aceitamos o configurado
// em AUTH_COOKIE_NAME (padrão "orderly_burger_token") ou qualquer cookie cujo
// nome contenha "token"/"jwt". A validação real da sessão é feita pelo backend
// e pelo AuthGate do core.
const AUTH_COOKIE_NAME =
  process.env.AUTH_COOKIE_NAME ?? "orderly_burger_token";
const AUTH_COOKIE_PATTERN = /token|jwt/i;

function hasAuthCookie(request: NextRequest) {
  return request.cookies
    .getAll()
    .some(
      ({ name }) =>
        name === AUTH_COOKIE_NAME || AUTH_COOKIE_PATTERN.test(name),
    );
}

const publicPaths = [
  "/login",
  "/cadastro",
  "/verificar",
  "/forgot-password",
  "/password-reset",
  "/cardapio",
];

const protectedPaths = [
  "/estoque",
  "/produtos",
  "/painel",
  "/loja",
  "/relatorios",
  "/conta",
  "/pedidos",
  "/checkout",
];

function isPublicPath(pathname: string) {
  return publicPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function isProtectedPath(pathname: string) {
  return protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const hasToken = hasAuthCookie(request);

  if (isPublicPath(pathname)) {
    if (hasToken && (pathname === "/login" || pathname === "/cadastro")) {
      return NextResponse.redirect(new URL("/cardapio", request.url));
    }
    return NextResponse.next();
  }

  if (isProtectedPath(pathname) && !hasToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};

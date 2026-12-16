import { type NextRequest, NextResponse } from "next/server";

// Cookie HTTP-only do JWT emitido pela instance-pharmacy (:8081).
//
// A detecção da sessão segue o fluxo das demais instâncias (proxy de API +
// guarda de rotas), mas NÃO depende de uma palavra específica no nome do
// cookie ("token", "jwt", "pharma"...). Um cookie é reconhecido quando:
//   1. o nome bate exatamente com AUTH_COOKIE_NAME (se configurado); ou
//   2. o VALOR possui estrutura válida de JWT (header.payload.assinatura em
//      base64url, header JSON com `alg` e payload JSON), independentemente
//      do nome dado ao cookie no backend.
// Tokens com claim `exp` já expirada são descartados imediatamente.
// Além disso, em /login e /cadastro confirmamos a sessão em /api/profile
// deste backend (:8081) antes de redirecionar, evitando colisão com cookies
// de outras instâncias (burguer/pcbuilder) abertas no mesmo host (localhost).
const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME?.trim() || null;
const BACKEND_ORIGIN = process.env.API_PROXY_TARGET ?? "http://localhost:8081";

const BASE64URL_SEGMENT = /^[A-Za-z0-9_-]+={0,2}$/;

type JwtInspection = { kind: "not-jwt" } | { kind: "jwt"; expired: boolean };

function decodeBase64UrlJson(segment: string): unknown {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(
    base64.length + ((4 - (base64.length % 4)) % 4),
    "=",
  );
  try {
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function inspectJwt(rawValue: string): JwtInspection {
  let value = rawValue.trim();
  try {
    value = decodeURIComponent(value);
  } catch {
    // Mantém o valor original se não estiver URL-encoded.
  }
  value = value.replace(/^bearer\s+/i, "");

  const segments = value.split(".");
  if (segments.length !== 3) return { kind: "not-jwt" };

  const [header, payload, signature] = segments;
  if (
    !BASE64URL_SEGMENT.test(header) ||
    !BASE64URL_SEGMENT.test(payload) ||
    (signature !== "" && !BASE64URL_SEGMENT.test(signature))
  ) {
    return { kind: "not-jwt" };
  }

  const decodedHeader = decodeBase64UrlJson(header);
  const decodedPayload = decodeBase64UrlJson(payload);
  if (
    !isPlainObject(decodedHeader) ||
    typeof decodedHeader.alg !== "string" ||
    !isPlainObject(decodedPayload)
  ) {
    return { kind: "not-jwt" };
  }

  const exp = decodedPayload.exp;
  const expired =
    typeof exp === "number" && Number.isFinite(exp) && exp * 1000 <= Date.now();
  return { kind: "jwt", expired };
}

function hasAuthCookie(request: NextRequest) {
  return request.cookies.getAll().some(({ name, value }) => {
    if (!value) return false;
    const jwt = inspectJwt(value);

    if (AUTH_COOKIE_NAME && name === AUTH_COOKIE_NAME) {
      return !(jwt.kind === "jwt" && jwt.expired);
    }

    return jwt.kind === "jwt" && !jwt.expired;
  });
}

async function hasActiveBackendSession(request: NextRequest): Promise<boolean> {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return false;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1500);
  try {
    const response = await fetch(new URL("/api/profile", BACKEND_ORIGIN), {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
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

function matchesPath(paths: string[], pathname: string) {
  return paths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const hasToken = hasAuthCookie(request);

  if (matchesPath(publicPaths, pathname)) {
    if (hasToken && (pathname === "/login" || pathname === "/cadastro")) {
      const sessionValid = await hasActiveBackendSession(request);
      if (sessionValid) {
        return NextResponse.redirect(new URL("/cardapio", request.url));
      }
    }
    return NextResponse.next();
  }

  if (matchesPath(protectedPaths, pathname) && !hasToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};

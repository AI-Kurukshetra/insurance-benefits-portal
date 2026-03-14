import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient, type CookieMethodsServerDeprecated, type CookieOptions } from "@supabase/ssr";
import { roleHome } from "./lib/auth";
import { LOCAL_AUTH_COOKIE, deserializeCookieValue, isLocalSessionPath, type LocalAuthSession } from "./lib/local-session";

const PUBLIC_PATHS = [
  "/",
  "/plans",
  "/providers",
  "/provide",
  "/provider",
  "/about",
  "/support",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/api/health",
  "/api/plans",
  "/api/providers",
];

const MEMBER_PATHS = [
  "/dashboard",
  "/my-plans",
  "/claims",
  "/documents",
  "/id-card",
  "/dependents",
  "/beneficiaries",
  "/wellness",
  "/billing",
  "/notifications",
  "/profile",
  "/get-covered",
];

const normalizeSameSite = (options?: CookieOptions) => {
  if (!options) return options;
  const sameSite = options.sameSite;
  return {
    ...options,
    sameSite: sameSite === true ? "lax" : sameSite === false ? undefined : sameSite,
  };
};

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(path + "/"));
}

function isMemberPath(pathname: string) {
  return MEMBER_PATHS.some((path) => pathname === path || pathname.startsWith(path + "/"));
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();

  const cookieMethods: CookieMethodsServerDeprecated = {
    get(name: string) {
      return request.cookies.get(name)?.value;
    },
    set(name: string, value: string, options: CookieOptions) {
      response.cookies.set({ name, value, ...normalizeSameSite(options) });
    },
    remove(name: string, options: CookieOptions) {
      response.cookies.set({ name, value: "", ...normalizeSameSite(options), maxAge: 0 });
    },
  };

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: cookieMethods,
    }
  );

  try {
    await supabase.auth.getSession();

    const { data } = await supabase.auth.getUser();
    const user = data.user;
    const { pathname } = request.nextUrl;
    const isPublic = isPublicPath(pathname);
    const localSession = deserializeCookieValue<LocalAuthSession>(request.cookies.get(LOCAL_AUTH_COOKIE)?.value);

    let role: string | null = null;
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      role = profile?.role ?? null;
      response.headers.set("x-user-role", role ?? "");
      response.headers.set("x-user-id", user.id);
    }

    if (!user && localSession) {
      if (pathname.startsWith("/login") || pathname.startsWith("/signup")) {
        const url = request.nextUrl.clone();
        url.pathname = "/plans";
        return NextResponse.redirect(url);
      }

      if (pathname.startsWith("/admin") || pathname.startsWith("/employer") || pathname.startsWith("/broker") || pathname.startsWith("/provider")) {
        const url = request.nextUrl.clone();
        url.pathname = "/plans";
        return NextResponse.redirect(url);
      }

      if (isMemberPath(pathname) && !isLocalSessionPath(pathname)) {
        const url = request.nextUrl.clone();
        url.pathname = "/plans";
        return NextResponse.redirect(url);
      }

      if (!isPublic && !isLocalSessionPath(pathname) && pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Authentication required" }, { status: 401 });
      }

      return response;
    }

    if (!user && !isPublic) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }

    if (user && (pathname.startsWith("/login") || pathname.startsWith("/signup"))) {
      const url = request.nextUrl.clone();
      url.pathname = roleHome(role);
      return NextResponse.redirect(url);
    }

    if (user) {
      if (pathname.startsWith("/admin") && role !== "admin") {
        const url = request.nextUrl.clone();
        url.pathname = roleHome(role);
        url.searchParams.set("toast", "role");
        return NextResponse.redirect(url);
      }
      if (pathname.startsWith("/employer") && role !== "employer") {
        const url = request.nextUrl.clone();
        url.pathname = roleHome(role);
        url.searchParams.set("toast", "role");
        return NextResponse.redirect(url);
      }
      if (pathname.startsWith("/broker") && role !== "broker") {
        const url = request.nextUrl.clone();
        url.pathname = roleHome(role);
        url.searchParams.set("toast", "role");
        return NextResponse.redirect(url);
      }
      if (pathname.startsWith("/provider") && role !== "provider") {
        const url = request.nextUrl.clone();
        url.pathname = roleHome(role);
        url.searchParams.set("toast", "role");
        return NextResponse.redirect(url);
      }
      if (isMemberPath(pathname) && role !== "member") {
        const url = request.nextUrl.clone();
        url.pathname = roleHome(role);
        url.searchParams.set("toast", "role");
        return NextResponse.redirect(url);
      }
    }

    return response;
  } catch (_error) {
    return response;
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/health).*)"],
};

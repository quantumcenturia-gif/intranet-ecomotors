import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/choco";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isLogin = path.startsWith("/login");
  // /activar: crear la contraseña desde el enlace del correo · /invitacion: invitados externos (sin sesión)
  const isPublic = isLogin || path.startsWith("/recuperar") || path.startsWith("/auth/") || path.startsWith("/activar") || path.startsWith("/invitacion");
  if (!user && !isPublic) {
    // Tras iniciar sesión vuelve a la página que se quería abrir (p. ej. /chocoemu desde el correo)
    const login = new URL("/login", request.url);
    if (path !== "/" && request.method === "GET") login.searchParams.set("next", path + request.nextUrl.search);
    return NextResponse.redirect(login);
  }
  if (user && (isLogin || path.startsWith("/recuperar"))) {
    return NextResponse.redirect(new URL(safeNext(request.nextUrl.searchParams.get("next")) ?? "/", request.url));
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};

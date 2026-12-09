import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions } from "./cookies";

/** Frissíti a munkamenetet, és belépéshez köti az /admin oldalakat (a /admin/login kivételével). */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookieOptions,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          // A frissített munkamenetet tartalmazó választ nem szabad gyorsítótárazni.
          Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  // Jelszó-reset után a felhasználó csak az új jelszó megadása oldalt érheti el, amíg nem cserélt jelszót.
  if (user?.app_metadata?.must_change_password === true && path !== "/uj-jelszo") {
    const url = request.nextUrl.clone();
    url.pathname = "/uj-jelszo";
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (!user && path.startsWith("/admin") && path !== "/admin/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}

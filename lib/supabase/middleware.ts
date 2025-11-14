import { createServerClient } from "@supabase/ssr";
import { User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Do not run code between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: DO NOT REMOVE auth.getUser()

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const publicRoutes = [
    "/auth/login",
    "/auth/sign-up",
    "/auth/forgot-password",
    "/auth/update-password",
  ];
  const adminRoutes = ["/admin", "/admin/tasks", "/admin/users"];
  const creatorRoutes = ["/creator"];
  const takerRoutes = ["/taker"];

  const pathname = request.nextUrl.pathname;
  const cleanPathname = pathname.split("?")[0].split("#")[0].replace(/\/$/, "");
  const role = (user as User)?.user_metadata.role;

  const isPublicRoutes = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );
  const isAdminRoutes = adminRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  const isCreatorRoutes = creatorRoutes.some(
    (route) => cleanPathname === route || cleanPathname.startsWith(route + "/")
  );
  const isTakerRoutes = takerRoutes.some(
    (route) => cleanPathname === route || cleanPathname.startsWith(route + "/")
  );

  // not authenticated
  if (!user && !isPublicRoutes) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  // authenticated
  if (user && isPublicRoutes) {
    switch (role) {
      case "Admin": {
        const url = request.nextUrl.clone();
        url.pathname = "/admin";
        return NextResponse.redirect(url);
      }
      case "Creator": {
        const url = request.nextUrl.clone();
        url.pathname = "/creator";
        return NextResponse.redirect(url);
      }
      case "Taker": {
        const url = request.nextUrl.clone();
        url.pathname = "/taker";
        return NextResponse.redirect(url);
      }
      default: {
        const url = request.nextUrl.clone();
        url.pathname = "/auth/login";
        return NextResponse.redirect(url);
      }
    }
  }

  // admin redirection
  if (role === "Admin" && !isAdminRoutes) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    return NextResponse.redirect(url);
  }

  // creator redirection
  if (role === "Creator" && !isCreatorRoutes) {
    const url = request.nextUrl.clone();
    url.pathname = "/creator";
    return NextResponse.redirect(url);
  }

  // taker redirection
  if (role === "Taker" && !isTakerRoutes) {
    const url = request.nextUrl.clone();
    url.pathname = "/taker";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

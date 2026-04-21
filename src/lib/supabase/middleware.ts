import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseClientKey, getSupabaseUrl } from "@/lib/env";

const PROTECTED_PREFIXES = ["/dashboard", "/admin"];
const ADMIN_EMAIL = "admin@test.com";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    getSupabaseUrl(),
    getSupabaseClientKey(),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const pathname = request.nextUrl.pathname;
  const requiresAuth = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (!requiresAuth) {
    return response;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith("/admin")) {
    if (user.email?.toLowerCase() !== ADMIN_EMAIL) {
      const unauthorizedUrl = request.nextUrl.clone();
      unauthorizedUrl.pathname = "/unauthorized";
      return NextResponse.redirect(unauthorizedUrl);
    }
  }

  if (pathname.startsWith("/dashboard")) {
    const today = new Date().toISOString().slice(0, 10);

    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("status, expiry_date")
      .eq("user_id", user.id)
      .single();

    const isActive =
      subscription?.status === "active" &&
      typeof subscription.expiry_date === "string" &&
      subscription.expiry_date >= today;

    if (!isActive) {
      const subscribeUrl = request.nextUrl.clone();
      subscribeUrl.pathname = "/subscribe";
      return NextResponse.redirect(subscribeUrl);
    }
  }

  return response;
}

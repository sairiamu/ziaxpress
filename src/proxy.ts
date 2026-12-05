import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { getSupabasePublicEnv } from "@/lib/env/client";
import type { Database } from "@/lib/supabase/database.types";

const handleI18nRouting = createMiddleware(routing);

export async function proxy(request: NextRequest) {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } = getSupabasePublicEnv();
  const refreshedCookies: { name: string; value: string; options: CookieOptions }[] = [];
  const supabase = createServerClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            refreshedCookies.push({ name, value, options });
          });
        },
      },
    }
  );

  // Refresh and validate the token before route rendering; guards still authorize with server-side data.
  await supabase.auth.getClaims();

  const intlResponse = handleI18nRouting(request);
  refreshedCookies.forEach(({ name, value, options }) => {
    if (name.startsWith("sb-")) intlResponse.cookies.set(name, value, options);
  });
  return intlResponse;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};

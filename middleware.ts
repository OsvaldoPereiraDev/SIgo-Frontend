import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function getTenantSlug(host: string) {
  const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
  const hostname = host.split(":")[0].toLowerCase();
  const rootHost = root.split(":")[0].toLowerCase();
  if (hostname === rootHost || hostname === "localhost" || hostname === "127.0.0.1") return null;
  if (!hostname.endsWith(`.${rootHost}`)) return null;
  const slug = hostname.slice(0, -(rootHost.length + 1));
  if (!slug || ["www", "app", "admin"].includes(slug) || slug.includes(".")) return null;
  return slug;
}

export async function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const slug = getTenantSlug(request.headers.get("host") || "");
  if (slug) requestHeaders.set("x-sigo-tenant", slug);

  let response = NextResponse.next({ request: { headers: requestHeaders } });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers?: Record<string, string>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          requestHeaders.set("cookie", request.cookies.toString());
          response = NextResponse.next({ request: { headers: requestHeaders } });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers || {}).forEach(([key, value]) => response.headers.set(key, value));
        }
      }
    }
  );
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]
};

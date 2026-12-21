import { NextResponse } from "next/server";

const PROTECTED_PREFIXES = [
  { prefix: "/admin", requiredRole: "admin" },
  { prefix: "/faculty", requiredRole: "faculty" },
  { prefix: "/student", requiredRole: "student" },
];

function getBackendApiBaseUrl() {
  const raw = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const origin = raw.replace(/\/+$/, "").replace(/\/api$/, "");
  return `${origin}/api`;
}

function redirectToLogin(request, requiredRole, pathname) {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("role", requiredRole);
  loginUrl.searchParams.set("redirect", pathname);
  const res = NextResponse.redirect(loginUrl);
  res.cookies.delete("institutional_token");
  res.cookies.delete("institutional_role");
  return res;
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  const matched = PROTECTED_PREFIXES.find(
    (rule) =>
      pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`),
  );

  if (!matched) {
    return NextResponse.next();
  }

  const token = request.cookies.get("institutional_token")?.value;

  if (!token) {
    return redirectToLogin(request, matched.requiredRole, pathname);
  }

  try {
    const verifyRes = await fetch(`${getBackendApiBaseUrl()}/auth/me`, {
      headers: {
        Cookie: `institutional_token=${encodeURIComponent(token)}`,
      },
      cache: "no-store",
    });

    if (!verifyRes.ok) {
      return redirectToLogin(request, matched.requiredRole, pathname);
    }

    const json = await verifyRes.json().catch(() => ({}));
    const verifiedRole = json?.user?.role;

    if (!verifiedRole) {
      return redirectToLogin(request, matched.requiredRole, pathname);
    }

    if (verifiedRole !== matched.requiredRole) {
      const homeForRole =
        verifiedRole === "admin"
          ? "/admin"
          : verifiedRole === "faculty"
            ? "/faculty"
            : "/student";
      return NextResponse.redirect(new URL(homeForRole, request.url));
    }

    return NextResponse.next();
  } catch {
    return redirectToLogin(request, matched.requiredRole, pathname);
  }
}

export default proxy;

export const config = {
  matcher: ["/admin/:path*", "/faculty/:path*", "/student/:path*"],
};

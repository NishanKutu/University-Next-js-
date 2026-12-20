import { NextResponse } from "next/server";

const PROTECTED_PREFIXES = [
  { prefix: "/admin", requiredRole: "admin" },
  { prefix: "/faculty", requiredRole: "faculty" },
  { prefix: "/student", requiredRole: "student" },
];

export function proxy(request) {
  const { pathname } = request.nextUrl;

  const matched = PROTECTED_PREFIXES.find(
    (rule) =>
      pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`),
  );

  if (!matched) {
    return NextResponse.next();
  }

  const token = request.cookies.get("institutional_token")?.value;
  const role = request.cookies.get("institutional_role")?.value;

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("role", matched.requiredRole);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (role && role !== matched.requiredRole) {
    const homeForRole =
      role === "admin"
        ? "/admin"
        : role === "faculty"
          ? "/faculty"
          : "/student";
    return NextResponse.redirect(new URL(homeForRole, request.url));
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: ["/admin/:path*", "/faculty/:path*", "/student/:path*"],
};

import { NextResponse, type NextRequest } from "next/server"

import { canAccessDashboard, roleOf } from "@/lib/roles"

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

type SessionPayload = {
  user?: { role?: unknown } | null
} | null

async function getSession(request: NextRequest): Promise<SessionPayload> {
  const cookie = request.headers.get("cookie")
  if (!cookie) return null

  try {
    const response = await fetch(`${apiUrl}/api/auth/get-session`, {
      headers: { cookie },
      cache: "no-store",
    })
    if (!response.ok) return null
    return (await response.json()) as SessionPayload
  } catch {
    return null
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Provider return POSTs are cross-site, so they carry no session cookie.
  // The handler only redirects to a result page; those pages stay protected.
  if (pathname === "/payment/return") return NextResponse.next()

  const session = await getSession(request)
  const isPassengerOnlyPath =
    pathname === "/book" ||
    pathname.startsWith("/book/") ||
    pathname === "/payment" ||
    pathname.startsWith("/payment/")

  if (!session?.user) {
    const signInUrl = new URL("/sign-in", request.url)
    if (isPassengerOnlyPath) {
      signInUrl.searchParams.set(
        "next",
        `${pathname}${request.nextUrl.search}`
      )
    }
    return NextResponse.redirect(signInUrl)
  }

  if (isPassengerOnlyPath) {
    if (session.user.role !== "PASSENGER") {
      const isStaff = session.user.role === "OPERATOR" || session.user.role === "ADMIN"
      return NextResponse.redirect(new URL(isStaff ? "/dashboard" : "/", request.url))
    }

    return NextResponse.next()
  }

  const role = roleOf(session.user)

  if (pathname === "/dashboard" && role === "PASSENGER") {
    return NextResponse.redirect(
      new URL("/dashboard/bookings", request.url)
    )
  }

  if (!canAccessDashboard(pathname, role)) {
    return NextResponse.redirect(
      new URL(role === "PASSENGER" ? "/dashboard/bookings" : "/dashboard", request.url)
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/book/:path*",
    "/payment/:path*",
  ],
}

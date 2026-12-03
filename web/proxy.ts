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
  const session = await getSession(request)
  const { pathname } = request.nextUrl

  if (!session?.user) {
    return NextResponse.redirect(new URL("/sign-in", request.url))
  }

  const role = roleOf(session.user)

  if (!canAccessDashboard(pathname, role)) {
    return NextResponse.redirect(
      new URL(role === "PASSENGER" ? "/" : "/dashboard", request.url)
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
}

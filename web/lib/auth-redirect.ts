const LOCAL_ORIGIN = "https://railway-express.invalid"

export function safeBookingReturnTo(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.startsWith("/")) return undefined

  try {
    const target = new URL(value, LOCAL_ORIGIN)
    if (
      target.origin !== LOCAL_ORIGIN ||
      !/^\/book\/[^/]+$/.test(target.pathname)
    ) {
      return undefined
    }

    return `${target.pathname}${target.search}`
  } catch {
    return undefined
  }
}

export function authToggleHref(
  pathname: "/sign-in" | "/sign-up",
  returnTo?: string
) {
  if (!returnTo) return pathname

  const query = new URLSearchParams({ next: returnTo })
  return `${pathname}?${query.toString()}`
}

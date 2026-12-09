import { NextResponse } from "next/server"

// SSLCommerz POSTs the browser back to success_url/fail_url/cancel_url. A
// Next.js page cannot receive that POST, so this handler accepts it and
// redirects to the matching client page. It does not verify the payment or
// change any booking state.
function redirectToResult(request: Request) {
  const outcome = new URL(request.url).searchParams.get("outcome")
  const paths: Record<string, string> = {
    success: "/payment/success",
    cancel: "/payment/cancel",
  }
  const path = paths[outcome ?? ""] ?? "/payment/failure"

  return NextResponse.redirect(new URL(path, request.url), 303)
}

export function GET(request: Request) {
  return redirectToResult(request)
}

export function POST(request: Request) {
  return redirectToResult(request)
}

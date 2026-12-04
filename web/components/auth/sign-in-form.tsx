"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react"

import {
  authFocusRing,
  authInputClass,
  Field,
} from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { authToggleHref } from "@/lib/auth-redirect"
import { cn } from "@/lib/utils"

const errorMessages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password do not match.",
  INVALID_EMAIL: "Enter a valid email address.",
  TOO_MANY_REQUESTS: "Too many attempts. Wait a moment and try again.",
  EMAIL_NOT_VERIFIED: "Verify your email address before signing in.",
}

// SCR-004 routes each role to its landing screen. Staff land in the
// dashboard workspace; passengers continue to the public site.
const landingByRole: Record<string, string> = {
  PASSENGER: "/",
  OPERATOR: "/dashboard",
  ADMIN: "/dashboard",
}

export function SignInForm({ returnTo }: { returnTo?: string }) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    setError(null)
    setPending(true)

    const data = new FormData(event.currentTarget)
    const email = String(data.get("email") ?? "").trim()
    const password = String(data.get("password") ?? "")

    try {
      const { data: result, error: signInError } =
        await authClient.signIn.email({ email, password })

      if (signInError) {
        setError(
          errorMessages[signInError.code ?? ""] ??
            signInError.message ??
            "We could not sign you in. Please try again."
        )
        return
      }

      const role = (result?.user as { role?: string } | undefined)?.role
      router.push(returnTo ?? landingByRole[role ?? ""] ?? "/")
      router.refresh()
    } catch {
      setError(
        "We could not reach the server. Check your connection and try again."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="rounded-[1.75rem] bg-[#F4F1E8] p-6 text-[#08110F] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] sm:p-8">
      <p className="font-mono text-[10px] tracking-[0.22em] text-[#08110F]/50 uppercase">
        Account sign-in
      </p>
      <h2 className="mt-3 text-3xl font-medium tracking-[-0.03em]">
        Welcome back
      </h2>
      <p className="mt-2 text-sm text-[#08110F]/60">
        Use the email and password from your registration.
      </p>

      <form
        onSubmit={handleSubmit}
        aria-busy={pending}
        className="mt-7 flex flex-col gap-5"
      >
        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-[#B3352A]/25 bg-[#B3352A]/10 px-3.5 py-2.5 text-sm text-[#8F2A19]"
          >
            {error}
          </p>
        ) : null}

        <Field id="email" label="Email address">
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#08110F]/40"
            />
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className={authInputClass}
            />
          </div>
        </Field>

        <Field id="password" label="Password">
          <div className="relative">
            <Lock
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#08110F]/40"
            />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Your password"
              className={cn(authInputClass, "pr-12")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className={cn(
                "absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-[#08110F]/45 transition-colors hover:text-[#08110F]",
                authFocusRing
              )}
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </Field>

        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="mt-1 h-12 w-full gap-2 rounded-xl bg-[#08110F] px-6 text-[15px] font-semibold text-[#F4F1E8] hover:bg-[#17352C] focus-visible:ring-[#08110F] focus-visible:ring-offset-[#F4F1E8]"
        >
          {pending ? "Signing in…" : "Sign in"}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover/button:translate-x-0.5"
          />
        </Button>
      </form>

      <div className="mt-6 border-t border-dashed border-[#08110F]/20 pt-5 text-sm text-[#08110F]/60">
        New to Railway Express?{" "}
        <Link
          href={authToggleHref("/sign-up", returnTo)}
          className={cn(
            "font-semibold text-[#08110F] underline decoration-[#F2B441] decoration-2 underline-offset-4 hover:decoration-[#08110F]",
            authFocusRing
          )}
        >
          Create an account
        </Link>
      </div>
    </div>
  )
}

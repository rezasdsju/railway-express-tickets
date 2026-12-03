"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Menu, X } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { isStaffRole, roleOf } from "@/lib/roles"
import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

function RailMark() {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#F2B441]">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
        <path
          d="M7 3v18M17 3v18"
          stroke="#08110F"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M7 7h10M7 12h10M7 17h10"
          stroke="#08110F"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.8"
        />
      </svg>
    </span>
  )
}

function DefaultAvatar() {
  return (
    <svg viewBox="0 0 32 32" className="size-full" aria-hidden="true">
      <rect width="32" height="32" fill="#173A30" />
      <circle cx="16" cy="12" r="5" fill="#9DB3AB" />
      <path
        d="M5.5 30c0-5.8 4.7-9.5 10.5-9.5S26.5 24.2 26.5 30"
        fill="#9DB3AB"
      />
    </svg>
  )
}

function UserAvatar({ src }: { src?: string | null }) {
  return (
    <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-white/15 bg-[#173A30]">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- avatar URLs come from the auth provider
        <img
          src={src}
          alt=""
          className="size-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <DefaultAvatar />
      )}
    </span>
  )
}

function UserIdentity({
  user,
  role,
}: {
  user: { name: string; image?: string | null }
  role: string
}) {
  return (
    <>
      <UserAvatar src={user.image} />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="max-w-[9rem] truncate text-[13px] font-medium text-[#F4F1E8]">
          {user.name}
        </span>
        <span className="mt-1 font-mono text-[9px] tracking-[0.18em] text-[#8FA39B] uppercase">
          {role}
        </span>
      </span>
    </>
  )
}

export function Navbar() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [open, setOpen] = React.useState(false)
  const [signingOut, setSigningOut] = React.useState(false)
  const toggleRef = React.useRef<HTMLButtonElement>(null)

  const user = session?.user
  const role = roleOf(user)
  const showDashboard = Boolean(user) && isStaffRole(role)

  const links = [
    { href: "#search", label: "Search trains" },
    { href: "/bookings", label: "My bookings" },
    ...(showDashboard ? [{ href: "/dashboard", label: "Dashboard" }] : []),
    { href: "/help", label: "Help" },
  ]

  React.useEffect(() => {
    if (!open) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      setOpen(false)
      toggleRef.current?.focus()
    }

    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open])

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)

    try {
      await authClient.signOut()
    } finally {
      setOpen(false)
      setSigningOut(false)
      router.push("/")
      router.refresh()
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#08110F]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:h-[4.5rem] sm:px-6">
        <Link
          href="/"
          aria-label="Railway Express home"
          className={cn(
            "flex items-center gap-3 rounded-lg transition-opacity hover:opacity-90",
            focusRing
          )}
        >
          <RailMark />
          <span className="flex flex-col">
            <span className="text-[13px] font-semibold tracking-[0.18em] text-[#F4F1E8] uppercase">
              Railway Express
            </span>
            <span className="mt-1 font-mono text-[9px] tracking-[0.24em] text-[#7E938B] uppercase">
              Bangladesh · Rail tickets
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-3.5 py-2 text-sm text-[#C7D4CF] transition-colors hover:bg-white/5 hover:text-[#F4F1E8]",
                focusRing
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isPending ? (
            <span
              aria-hidden="true"
              className="hidden h-9 w-28 animate-pulse rounded-full bg-white/10 md:block"
            />
          ) : user ? (
            <div className="hidden items-center gap-3 md:flex">
              {showDashboard ? (
                <Link
                  href="/dashboard"
                  className={cn(
                    "flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1 pr-3.5 pl-1 transition-colors hover:border-white/20 hover:bg-white/[0.07]",
                    focusRing
                  )}
                >
                  <UserIdentity user={user} role={role} />
                </Link>
              ) : (
                <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1 pr-3.5 pl-1">
                  <UserIdentity user={user} role={role} />
                </div>
              )}

              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className={cn(
                  "rounded-full border border-white/15 px-3.5 py-2 text-sm text-[#C7D4CF] transition-colors hover:border-white/25 hover:bg-white/5 hover:text-[#F4F1E8] disabled:opacity-60",
                  focusRing
                )}
              >
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          ) : (
            <Link
              href="/sign-in"
              className={cn(
                "hidden rounded-full bg-[#F2B441] px-4 py-2 text-sm font-semibold text-[#08110F] transition-colors hover:bg-[#F7C567] md:inline-flex",
                focusRing
              )}
            >
              Sign in
            </Link>
          )}

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
            className={cn(
              "inline-flex size-10 items-center justify-center rounded-lg border border-white/15 text-[#F4F1E8] transition-colors hover:bg-white/5 lg:hidden",
              focusRing
            )}
          >
            {open ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        hidden={!open}
        className="border-t border-white/10 lg:hidden"
      >
        <nav
          aria-label="Mobile"
          className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4 sm:px-6"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-lg px-3 py-2.5 text-sm text-[#D7E0DC] transition-colors hover:bg-white/5 hover:text-[#F4F1E8]",
                focusRing
              )}
            >
              {link.label}
            </Link>
          ))}

          {!isPending && user ? (
            <>
              <div className="mt-2 flex items-center gap-2.5 border-t border-white/10 px-3 pt-4 pb-2">
                <UserAvatar src={user.image} />
                <span className="flex min-w-0 flex-col leading-none">
                  <span className="truncate text-sm font-medium text-[#F4F1E8]">
                    {user.name}
                  </span>
                  <span className="mt-1 font-mono text-[9px] tracking-[0.18em] text-[#8FA39B] uppercase">
                    {role}
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className={cn(
                  "mt-1 rounded-lg border border-white/15 px-3 py-2.5 text-sm text-[#D7E0DC] transition-colors hover:bg-white/5 hover:text-[#F4F1E8] disabled:opacity-60",
                  focusRing
                )}
              >
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </>
          ) : null}

          {!isPending && !user ? (
            <Link
              href="/sign-in"
              onClick={() => setOpen(false)}
              className={cn(
                "mt-2 rounded-lg bg-[#F2B441] px-3 py-2.5 text-center text-sm font-semibold text-[#08110F] transition-colors hover:bg-[#F7C567]",
                focusRing
              )}
            >
              Sign in
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import { Menu, X } from "lucide-react"

import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

const links = [
  { href: "#search", label: "Search trains" },
  { href: "/bookings", label: "My bookings" },
  { href: "/help", label: "Help" },
]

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

export function Navbar() {
  const [open, setOpen] = React.useState(false)
  const toggleRef = React.useRef<HTMLButtonElement>(null)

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

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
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
          <Link
            href="/sign-in"
            className={cn(
              "hidden rounded-full bg-[#F2B441] px-4 py-2 text-sm font-semibold text-[#08110F] transition-colors hover:bg-[#F7C567] md:inline-flex",
              focusRing
            )}
          >
            Sign in
          </Link>

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
            className={cn(
              "inline-flex size-10 items-center justify-center rounded-lg border border-white/15 text-[#F4F1E8] transition-colors hover:bg-white/5 md:hidden",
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
        className="border-t border-white/10 md:hidden"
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
        </nav>
      </div>
    </header>
  )
}

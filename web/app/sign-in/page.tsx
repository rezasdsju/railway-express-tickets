import type { Metadata } from "next"

import { SignInForm } from "@/components/auth/sign-in-form"
import { Navbar } from "@/components/site/navbar"
import { safeBookingReturnTo } from "@/lib/auth-redirect"

export const metadata: Metadata = {
  title: "Sign in — Railway Express",
  description: "Sign in to book train tickets and manage your bookings.",
}

const roles = [
  {
    role: "Passenger",
    body: "Search trains, book seats, and review your journey history.",
  },
  {
    role: "Operator",
    body: "Manage train schedules and review bookings for your routes.",
  },
  {
    role: "Admin",
    body: "Manage users, roles, and overall system data.",
  },
]

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const { next } = await searchParams
  const returnTo = safeBookingReturnTo(next)

  return (
    <div className="min-h-svh bg-[#08110F]">
      <a
        href="#sign-in"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#F2B441] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#08110F]"
      >
        Skip to sign-in form
      </a>
      <Navbar />

      <main className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_12%_0%,#133129_0%,#08110F_62%)]" />
          <div
            className="absolute inset-x-0 bottom-0 h-56 opacity-60 [mask-image:linear-gradient(to_top,black,transparent)]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(244,241,232,0.09) 0 1px, transparent 1px 34px)",
            }}
          />
        </div>

        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:gap-16 lg:pt-20 lg:pb-24">
          <section aria-labelledby="sign-in-heading">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-[#F2B441]/30 bg-[#F2B441]/10 px-3 py-1 font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-[#F2B441]"
              />
              Existing account
            </p>

            <h1
              id="sign-in-heading"
              className="mt-6 max-w-lg text-balance text-[clamp(2rem,6vw,3.5rem)] leading-[1.02] font-medium tracking-[-0.035em] text-[#F4F1E8]"
            >
              Pick up your{" "}
              <span className="text-[#F2B441]">journey.</span>
            </h1>

            <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-[#B9C8C2]">
              Sign in with the email you registered with. Your account role
              decides which part of the platform you land in.
            </p>

            <div
              aria-hidden="true"
              className="mt-10 hidden items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-[#7E938B] uppercase lg:flex"
            >
              <span>Departed</span>
              <span className="relative h-px w-28 bg-[#F4F1E8]/15">
                <span className="absolute top-1/2 left-0 size-2 -translate-y-1/2 rounded-full bg-[#F2B441]" />
                <span className="absolute top-1/2 right-0 size-2 -translate-y-1/2 rounded-full border border-[#F2B441] bg-[#08110F]" />
              </span>
              <span>Arrived</span>
            </div>

            <ul className="mt-10 grid gap-4 lg:mt-12">
              {roles.map((item) => (
                <li
                  key={item.role}
                  className="flex flex-col gap-1 border-l border-[#F4F1E8]/15 pl-4 sm:flex-row sm:items-baseline sm:gap-5"
                >
                  <span className="w-24 shrink-0 font-mono text-[10px] tracking-[0.2em] text-[#F2B441] uppercase">
                    {item.role}
                  </span>
                  <span className="text-sm leading-relaxed text-[#8FA39B]">
                    {item.body}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="sign-in"
            aria-label="Sign in"
            tabIndex={-1}
            className="scroll-mt-24 focus:outline-none"
          >
            <SignInForm returnTo={returnTo} />
          </section>
        </div>
      </main>
    </div>
  )
}

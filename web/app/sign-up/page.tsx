import type { Metadata } from "next"

import { SignUpForm } from "@/components/auth/sign-up-form"
import { Navbar } from "@/components/site/navbar"
import { safeBookingReturnTo } from "@/lib/auth-redirect"

export const metadata: Metadata = {
  title: "Create your account — Railway Express",
  description:
    "Create a passenger account to book train tickets and keep your booking history.",
}

const benefits = [
  {
    title: "Passenger from day one",
    body: "Every new account starts with the Passenger role.",
  },
  {
    title: "Booking history in one place",
    body: "Find every confirmed journey under your account.",
  },
  {
    title: "Fares always in BDT",
    body: "Prices and times follow Bangladesh standards.",
  },
]

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const { next } = await searchParams
  const returnTo = safeBookingReturnTo(next)

  return (
    <div className="min-h-svh bg-[#08110F]">
      <a
        href="#sign-up"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#F2B441] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#08110F]"
      >
        Skip to sign-up form
      </a>
      <Navbar />

      <main className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_12%_0%,#133129_0%,#08110F_62%)]" />
          <div
            className="absolute inset-x-0 bottom-0 h-56 opacity-60 mask-[linear-gradient(to_top,black,transparent)]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(244,241,232,0.09) 0 1px, transparent 1px 34px)",
            }}
          />
        </div>

        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:gap-16 lg:pt-20 lg:pb-24">
          <section aria-labelledby="sign-up-heading">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-[#F2B441]/30 bg-[#F2B441]/10 px-3 py-1 font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-[#F2B441]"
              />
              Passenger registration
            </p>

            <h1
              id="sign-up-heading"
              className="mt-6 max-w-lg text-balance text-[clamp(2rem,6vw,3.5rem)] leading-[1.02] font-medium tracking-[-0.035em] text-[#F4F1E8]"
            >
              Board with an account.{" "}
              <span className="text-[#F2B441]">Keep the journey.</span>
            </h1>

            <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-[#B9C8C2]">
              Book seats, keep your booking history, and get a clear confirmation
              for every trip.
            </p>

            <div
              aria-hidden="true"
              className="mt-10 hidden items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-[#7E938B] uppercase lg:flex"
            >
              <span>From</span>
              <span className="relative h-px w-28 bg-[#F4F1E8]/15">
                <span className="absolute top-1/2 left-0 size-2 -translate-y-1/2 rounded-full border border-[#F2B441] bg-[#08110F]" />
                <span className="absolute top-1/2 right-0 size-2 -translate-y-1/2 rounded-full bg-[#F2B441]" />
              </span>
              <span>To</span>
            </div>

            <ul className="mt-10 grid gap-5 sm:grid-cols-3 lg:mt-12">
              {benefits.map((benefit) => (
                <li
                  key={benefit.title}
                  className="border-l border-[#F4F1E8]/15 pl-4"
                >
                  <p className="text-sm font-medium text-[#F4F1E8]">
                    {benefit.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#8FA39B]">
                    {benefit.body}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section id="sign-up" aria-label="Sign up" tabIndex={-1} className="scroll-mt-24 focus:outline-none">
            <SignUpForm returnTo={returnTo} />
          </section>
        </div>
      </main>
    </div>
  )
}

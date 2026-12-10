import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"

import { Navbar } from "@/components/site/navbar"

export const metadata: Metadata = {
  title: "Payment successful — Railway Express",
  description: "Your payment was received.",
}

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-svh bg-[#08110F]">
      <Navbar />

      <main className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6 lg:py-24">
        <section className="rounded-2xl border border-[#7FD1B9]/25 bg-[#7FD1B9]/[0.06] p-6 text-center sm:p-10">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-[#7FD1B9]/30 bg-[#7FD1B9]/10 text-[#A7E3D3]">
            <CheckCircle2 aria-hidden="true" className="size-6" />
          </span>
          <p className="mt-6 font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
            Payment
          </p>
          <h1 className="mt-2 text-3xl font-medium tracking-[-0.03em] text-balance text-[#F4F1E8]">
            Payment successful
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#8FA39B]">
            Your payment was received. Seats are confirmed only after the
            provider&apos;s confirmation is verified.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/dashboard/bookings"
              className="inline-flex items-center justify-center rounded-xl bg-[#F2B441] px-5 py-2.5 text-sm font-semibold text-[#08110F] transition-colors hover:bg-[#F7C567] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
            >
              View my bookings
            </Link>
            <Link
              href="/search"
              className="rounded-lg px-2 py-2 text-sm text-[#C7D4CF] transition-colors hover:text-[#F4F1E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
            >
              Back to search
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}

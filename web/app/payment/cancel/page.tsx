import type { Metadata } from "next"
import Link from "next/link"
import { Ban } from "lucide-react"

import { Navbar } from "@/components/site/navbar"

export const metadata: Metadata = {
  title: "Payment cancelled — Railway Express",
  description: "The payment was cancelled.",
}

export default function PaymentCancelPage() {
  return (
    <div className="min-h-svh bg-[#08110F]">
      <Navbar />

      <main className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6 lg:py-24">
        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center sm:p-10">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-[#F2B441]/30 bg-[#F2B441]/10 text-[#F7D28B]">
            <Ban aria-hidden="true" className="size-6" />
          </span>
          <p className="mt-6 font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
            Payment
          </p>
          <h1 className="mt-2 text-3xl font-medium tracking-[-0.03em] text-balance text-[#F4F1E8]">
            Payment cancelled
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#8FA39B]">
            The payment was cancelled and no seats were reserved. You can return
            to search and book again.
          </p>
          <Link
            href="/search"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#F2B441] px-5 py-2.5 text-sm font-semibold text-[#08110F] transition-colors hover:bg-[#F7C567] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
          >
            Back to search
          </Link>
        </section>
      </main>
    </div>
  )
}

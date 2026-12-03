import type { Metadata } from "next"

import { Hero } from "@/components/site/hero"
import { Navbar } from "@/components/site/navbar"

export const metadata: Metadata = {
  title: "Railway Express — Train tickets in Bangladesh",
  description:
    "Search trains by departure station, destination, and travel date, then book your seat.",
}

export default function Page() {
  return (
    <div className="min-h-svh bg-[#08110F]">
      <a
        href="#search"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#F2B441] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#08110F]"
      >
        Skip to train search
      </a>
      <Navbar />
      <main>
        <Hero />
      </main>
    </div>
  )
}

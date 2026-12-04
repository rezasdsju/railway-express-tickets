import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { TrainForm } from "@/components/dashboard/train-form"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "New train — Railway Express",
  description: "Add a train schedule and fare.",
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

export default function NewTrainPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="border-b border-white/10 pb-8">
        <Link
          href="/dashboard/trains"
          className={cn(
            "inline-flex items-center gap-2 rounded-md text-sm text-[#8FA39B] transition-colors hover:text-[#F4F1E8]",
            focusRing
          )}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to trains
        </Link>
        <p className="mt-6 font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
          Train catalog
        </p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance sm:text-4xl">
          Add a train
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8FA39B]">
          Enter the route, schedule, and fare. Every train carries a fixed 100
          seats.
        </p>
      </header>

      <TrainForm />
    </div>
  )
}

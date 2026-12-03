import { ClipboardList } from "lucide-react"

export default function DashboardBookingsPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="border-b border-white/10 pb-8">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
          Reservations
        </p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance sm:text-4xl">
          Bookings
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8FA39B]">
          Review confirmed reservations across the network.
        </p>
      </header>

      <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
        <ClipboardList
          aria-hidden="true"
          className="mx-auto size-6 text-[#F2B441]"
        />
        <p className="mt-4 text-sm font-medium text-[#F4F1E8]">
          Booking administration is next
        </p>
        <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-[#8FA39B]">
          The all-bookings view will be built here.
        </p>
      </div>
    </div>
  )
}

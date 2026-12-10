import { OverviewSections } from "@/components/dashboard/overview-sections"
import { OverviewStatsCards } from "@/components/dashboard/overview-stats"

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="border-b border-white/10 pb-8">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
          Staff workspace
        </p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance sm:text-4xl">
          Operations overview
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8FA39B]">
          Accounts, schedules, and bookings in one place. Pick an area to start.
        </p>
      </header>

      <OverviewStatsCards />

      <section aria-labelledby="sections-heading">
        <h2 id="sections-heading" className="sr-only">
          Workspace sections
        </h2>
        <OverviewSections />
      </section>
    </div>
  )
}

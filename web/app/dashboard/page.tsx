import Link from "next/link"
import { ArrowUpRight, ClipboardList, TrainFront, Users } from "lucide-react"

import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

const sections = [
  {
    href: "/dashboard/users",
    label: "Users & roles",
    icon: Users,
    description:
      "Review registered accounts and set Passenger, Operator, or Admin access.",
    tag: "Available",
  },
  {
    href: "/dashboard/trains",
    label: "Trains",
    icon: TrainFront,
    description:
      "Publish schedules and fares for every route. Capacity stays fixed at 100.",
    tag: "Next",
  },
  {
    href: "/dashboard/bookings",
    label: "Bookings",
    icon: ClipboardList,
    description: "Review confirmed reservations across the network.",
    tag: "Next",
  },
]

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

      <section aria-labelledby="sections-heading">
        <h2 id="sections-heading" className="sr-only">
          Workspace sections
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sections.map((section) => {
            const Icon = section.icon
            return (
              <li key={section.href}>
                <Link
                  href={section.href}
                  className={cn(
                    "group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-[#F2B441]/30 hover:bg-white/[0.05]",
                    focusRing
                  )}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-[#08110F] text-[#F2B441]">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 font-mono text-[9px] tracking-[0.18em] uppercase",
                        section.tag === "Available"
                          ? "border-[#7FD1B9]/25 bg-[#7FD1B9]/10 text-[#A7E3D3]"
                          : "border-white/10 bg-white/5 text-[#8FA39B]"
                      )}
                    >
                      {section.tag}
                    </span>
                  </span>

                  <span className="mt-5 flex items-center gap-1.5 text-base font-medium text-[#F4F1E8]">
                    {section.label}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 text-[#7E938B] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                  <span className="mt-1.5 text-sm leading-relaxed text-[#8FA39B]">
                    {section.description}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

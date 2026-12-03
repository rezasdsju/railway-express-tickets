"use client"

import Link from "next/link"
import { ArrowUpRight, ClipboardList, TrainFront, Users } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { canAccessDashboard, roleOf } from "@/lib/roles"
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
    tag: "Admin",
  },
  {
    href: "/dashboard/trains",
    label: "Trains",
    icon: TrainFront,
    description:
      "Publish schedules and fares for every route. Capacity stays fixed at 100.",
    tag: "Staff",
  },
  {
    href: "/dashboard/bookings",
    label: "Bookings",
    icon: ClipboardList,
    description: "Review confirmed reservations across the network.",
    tag: "Staff",
  },
]

export function OverviewSections() {
  const { data: session, isPending } = authClient.useSession()
  const role = roleOf(session?.user)
  const visibleSections = isPending
    ? []
    : sections.filter((section) =>
        canAccessDashboard(section.href, role)
      )

  if (isPending) {
    return (
      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-40 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
          />
        ))}
      </div>
    )
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {visibleSections.map((section) => {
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
                    section.tag === "Admin"
                      ? "border-[#F2B441]/30 bg-[#F2B441]/10 text-[#F7D28B]"
                      : "border-[#7FD1B9]/25 bg-[#7FD1B9]/10 text-[#A7E3D3]"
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
  )
}

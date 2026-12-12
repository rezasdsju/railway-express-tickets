"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowLeft,
  ClipboardList,
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  TrainFront,
  Users,
  type LucideIcon,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { canAccessDashboard, roleOf } from "@/lib/roles"
import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

type NavItem = {
  href: string
  label: string
  icon: LucideIcon
  exact?: boolean
}

const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
      { href: "/dashboard/trains", label: "Trains", icon: TrainFront },
      { href: "/dashboard/bookings", label: "Bookings", icon: ClipboardList },
      { href: "/dashboard/chat", label: "Chat", icon: MessageSquare },
    ],
  },
  {
    label: "Administration",
    items: [{ href: "/dashboard/users", label: "Users & roles", icon: Users }],
  },
]

const roleTone: Record<string, string> = {
  PASSENGER: "border-[#9DB3AB]/25 bg-[#9DB3AB]/10 text-[#C7D4CF]",
  OPERATOR: "border-[#7FD1B9]/25 bg-[#7FD1B9]/10 text-[#A7E3D3]",
  ADMIN: "border-[#F2B441]/30 bg-[#F2B441]/10 text-[#F7D28B]",
}

function isActivePath(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

export function DashboardSidebar() {
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()

  const user = session?.user
  const role = roleOf(user)
  const isPassenger = role === "PASSENGER"
  const visibleGroups =
    user && !isPending
      ? navGroups
          .map((group) => ({
            ...group,
            items: group.items.filter((item) =>
              canAccessDashboard(item.href, role)
            ),
          }))
          .filter((group) => group.items.length > 0)
      : []

  return (
    <>
      <nav
        aria-label="Dashboard"
        className="-mx-4 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:hidden"
      >
        {isPending ? (
          <div aria-hidden="true" className="flex items-center gap-1.5">
            {[0, 1, 2].map((item) => (
              <span
                key={item}
                className="h-9 w-24 animate-pulse rounded-full bg-white/10"
              />
            ))}
          </div>
        ) : (
          <ul className="flex w-max items-center gap-1.5">
            {visibleGroups.flatMap((group) => group.items).map((item) => {
            const active = isActivePath(pathname, item)
            const Icon = item.icon
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm whitespace-nowrap transition-colors",
                    active
                      ? "border-[#F2B441]/30 bg-[#F2B441]/10 text-[#F2B441]"
                      : "border-white/10 bg-white/[0.03] text-[#C7D4CF] hover:border-white/20 hover:text-[#F4F1E8]",
                    focusRing
                  )}
                >
                  <Icon aria-hidden="true" className="size-4" />
                  {item.label}
                </Link>
              </li>
            )
            })}
          </ul>
        )}
      </nav>

      <aside className="hidden lg:flex lg:flex-col lg:gap-6 lg:self-start">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
            {isPassenger ? "Passenger account" : "Staff workspace"}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#8FA39B]">
            {isPassenger
              ? "Your journeys and tickets"
              : "Railway Express operations"}
          </p>

          <div className="mt-5 flex flex-col gap-5">
            {isPending ? (
              <div aria-hidden="true" className="flex flex-col gap-1.5">
                {[0, 1, 2, 3].map((item) => (
                  <span
                    key={item}
                    className="h-8 animate-pulse rounded-lg bg-white/5"
                  />
                ))}
              </div>
            ) : (
              visibleGroups.map((group) => (
              <div key={group.label}>
                <p className="px-1 font-mono text-[9px] tracking-[0.2em] text-[#7E938B] uppercase">
                  {group.label}
                </p>
                <ul className="mt-2 flex flex-col gap-0.5">
                  {group.items.map((item) => {
                    const active = isActivePath(pathname, item)
                    const Icon = item.icon
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                            active
                              ? "bg-[#F2B441]/10 text-[#F4F1E8]"
                              : "text-[#8FA39B] hover:bg-white/5 hover:text-[#F4F1E8]",
                            focusRing
                          )}
                        >
                          <Icon
                            aria-hidden="true"
                            className={cn(
                              "size-4 shrink-0",
                              active ? "text-[#F2B441]" : "text-[#7E938B]"
                            )}
                          />
                          {item.label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center gap-2 text-[#8FA39B]">
            <ShieldCheck aria-hidden="true" className="size-4" />
            <p className="font-mono text-[9px] tracking-[0.2em] uppercase">
              Your access
            </p>
          </div>

          {isPending ? (
            <span
              aria-hidden="true"
              className="mt-3 block h-5 w-24 animate-pulse rounded-full bg-white/10"
            />
          ) : user ? (
            <>
              <p className="mt-3 truncate text-sm font-medium text-[#F4F1E8]">
                {user.name}
              </p>
              <p
                className={cn(
                  "mt-2 inline-flex rounded-full border px-2 py-0.5 font-mono text-[9px] tracking-[0.18em] uppercase",
                  roleTone[role] ?? roleTone.PASSENGER
                )}
              >
                {role}
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm text-[#8FA39B]">Not signed in</p>
          )}
        </div>

        <Link
          href="/"
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-[#8FA39B] transition-colors hover:bg-white/5 hover:text-[#F4F1E8]",
            focusRing
          )}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to site
        </Link>
      </aside>
    </>
  )
}

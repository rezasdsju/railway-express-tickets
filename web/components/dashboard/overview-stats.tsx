"use client"

import * as React from "react"
import {
  BadgeDollarSign,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Clock3,
  Ticket,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { isStaffRole, roleOf } from "@/lib/roles"
import { formatFare } from "@/lib/train-format"

type OverviewStats = {
  bookings: {
    total: number
    last7Days: number
    byStatus: {
      PENDING_PAYMENT: number
      CONFIRMED: number
      PAID_UNCONFIRMED: number
    }
  }
  tickets: { confirmed: number }
  revenue: { amountMinor: number; currency: "BDT" }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value)
}

function isOverviewStats(value: unknown): value is OverviewStats {
  if (!isRecord(value) || !isRecord(value.bookings)) return false
  const { bookings } = value
  if (!isRecord(bookings.byStatus)) return false

  return (
    isCount(bookings.total) &&
    isCount(bookings.last7Days) &&
    isCount(bookings.byStatus.PENDING_PAYMENT) &&
    isCount(bookings.byStatus.CONFIRMED) &&
    isCount(bookings.byStatus.PAID_UNCONFIRMED) &&
    isRecord(value.tickets) &&
    isCount(value.tickets.confirmed) &&
    isRecord(value.revenue) &&
    isCount(value.revenue.amountMinor) &&
    value.revenue.currency === "BDT"
  )
}

function errorMessage(value: unknown) {
  if (!isRecord(value) || !isRecord(value.error)) return null
  return typeof value.error.message === "string" ? value.error.message : null
}

export function OverviewStatsCards() {
  const { data: session, isPending } = authClient.useSession()
  const role = roleOf(session?.user)

  const [stats, setStats] = React.useState<OverviewStats | null>(null)
  const [retryCount, setRetryCount] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  const enabled = !isPending && isStaffRole(role)

  React.useEffect(() => {
    if (!enabled) return

    let cancelled = false

    async function loadStats() {
      setLoading(true)
      setLoadError(null)

      try {
        const response = await fetch("/api/v1/admin/stats", {
          credentials: "same-origin",
          cache: "no-store",
          headers: { accept: "application/json" },
        })
        const body = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            errorMessage(body) ??
              `Could not load dashboard stats (HTTP ${response.status}).`
          )
        }

        if (!isRecord(body) || !isOverviewStats(body.data)) {
          throw new Error(
            "The dashboard stats response was not in the expected format."
          )
        }

        if (!cancelled) {
          setStats(body.data)
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load dashboard stats. Try again."
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadStats()
    return () => {
      cancelled = true
    }
  }, [enabled, retryCount])

  // Passengers never reach /dashboard, but the API is staff-only, so don't call it.
  if (!enabled) return null

  const cards = stats
    ? [
        {
          label: "Total bookings",
          value: String(stats.bookings.total),
          note:
            stats.bookings.last7Days === 1
              ? "1 booking in the last 7 days"
              : `${stats.bookings.last7Days} bookings in the last 7 days`,
          icon: ClipboardList,
        },
        {
          label: "Tickets confirmed",
          value: String(stats.tickets.confirmed),
          note: "Passengers on confirmed bookings",
          icon: Ticket,
        },
        {
          label: "Revenue collected",
          value: formatFare(stats.revenue.amountMinor),
          note: "Confirmed bookings only",
          icon: BadgeDollarSign,
        },
        {
          label: "Bookings last 7 days",
          value: String(stats.bookings.last7Days),
          note: "Rolling seven-day window",
          icon: Clock3,
        },
      ]
    : []

  const statuses = stats
    ? [
        {
          key: "PENDING_PAYMENT",
          label: "Payment pending",
          count: stats.bookings.byStatus.PENDING_PAYMENT,
          icon: Clock3,
          className: "text-[#F7D28B]",
        },
        {
          key: "CONFIRMED",
          label: "Confirmed",
          count: stats.bookings.byStatus.CONFIRMED,
          icon: CheckCircle2,
          className: "text-[#A7E3D3]",
        },
        {
          key: "PAID_UNCONFIRMED",
          label: "Paid, not confirmed",
          count: stats.bookings.byStatus.PAID_UNCONFIRMED,
          icon: CircleAlert,
          className: "text-[#F3B4AA]",
        },
      ]
    : []

  return (
    <section aria-labelledby="stats-heading" aria-busy={loading}>
      <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-white/10 pb-3">
        <h2
          id="stats-heading"
          className="text-base font-medium text-[#F4F1E8]"
        >
          At a glance
        </h2>
        <p className="font-mono text-[10px] tracking-[0.18em] text-[#8FA39B] uppercase">
          Bookings · BDT
        </p>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="mb-4 flex flex-col gap-4 border border-[#F3B4AA]/20 bg-[#F3B4AA]/[0.05] p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm leading-relaxed text-[#F3B4AA]">{loadError}</p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="w-fit rounded-lg border border-[#F3B4AA]/30 px-4 py-2 text-sm font-medium text-[#F4F1E8] transition-colors hover:bg-[#F3B4AA]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
          >
            Try again
          </button>
        </div>
      ) : null}

      {loading && !stats ? (
        <div
          role="status"
          aria-label="Loading dashboard stats"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              aria-hidden="true"
              className="h-32 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
            />
          ))}
        </div>
      ) : null}

      {stats ? (
        <>
          <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <dt className="font-mono text-[10px] tracking-[0.18em] text-[#8FA39B] uppercase">
                      {card.label}
                    </dt>
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-[#08110F] text-[#F2B441]">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                  </div>
                  <dd className="mt-4">
                    <span className="block text-2xl font-medium tracking-[-0.02em] text-[#F4F1E8] tabular-nums">
                      {card.value}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-[#8FA39B]">
                      {card.note}
                    </span>
                  </dd>
                </div>
              )
            })}
          </dl>

          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {statuses.map((status) => {
              const Icon = status.icon
              return (
                <li
                  key={status.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3"
                >
                  <span className="flex items-center gap-2 text-xs text-[#8FA39B]">
                    <Icon
                      aria-hidden="true"
                      className={`size-3.5 ${status.className}`}
                    />
                    {status.label}
                  </span>
                  <span className="font-mono text-sm text-[#F4F1E8] tabular-nums">
                    {status.count}
                  </span>
                </li>
              )
            })}
          </ul>
        </>
      ) : null}
    </section>
  )
}

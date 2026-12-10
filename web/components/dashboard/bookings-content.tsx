"use client"

import * as React from "react"
import Link from "next/link"
import {
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Clock3,
  TrainFront,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { roleOf } from "@/lib/roles"
import { formatFare } from "@/lib/train-format"

type BookingSummary = {
  id: string
  userId: string
  trainId: string
  status: "PENDING_PAYMENT" | "CONFIRMED" | "PAID_UNCONFIRMED"
  quantity: number
  tickets: { passengerName: string }[]
  totalPaid: { amountMinor: number; currency: "BDT" } | null
  bookingReference: string | null
  createdAt: string
  updatedAt: string
}

type BookingListResponse = {
  data: BookingSummary[]
  pagination: {
    page: number
    pageSize: number
    totalItems: number
    totalPages: number
    hasNext: boolean
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function isBookingSummary(value: unknown): value is BookingSummary {
  if (!isRecord(value)) return false
  const statuses = ["PENDING_PAYMENT", "CONFIRMED", "PAID_UNCONFIRMED"]

  return (
    typeof value.id === "string" &&
    typeof value.userId === "string" &&
    typeof value.trainId === "string" &&
    typeof value.status === "string" &&
    statuses.includes(value.status) &&
    typeof value.quantity === "number" &&
    Array.isArray(value.tickets) &&
    value.tickets.every(
      (ticket) => isRecord(ticket) && typeof ticket.passengerName === "string"
    ) &&
    (value.totalPaid === null ||
      (isRecord(value.totalPaid) &&
        typeof value.totalPaid.amountMinor === "number" &&
        value.totalPaid.currency === "BDT")) &&
    (typeof value.bookingReference === "string" ||
      value.bookingReference === null) &&
    typeof value.createdAt === "string" &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    typeof value.updatedAt === "string" &&
    Number.isFinite(Date.parse(value.updatedAt))
  )
}

function isBookingListResponse(value: unknown): value is BookingListResponse {
  if (!isRecord(value) || !Array.isArray(value.data) || !isRecord(value.pagination)) {
    return false
  }

  return (
    value.data.every(isBookingSummary) &&
    typeof value.pagination.page === "number" &&
    typeof value.pagination.pageSize === "number" &&
    typeof value.pagination.totalItems === "number" &&
    typeof value.pagination.totalPages === "number" &&
    typeof value.pagination.hasNext === "boolean"
  )
}

function errorMessage(value: unknown) {
  if (!isRecord(value) || !isRecord(value.error)) return null
  return typeof value.error.message === "string" ? value.error.message : null
}

const statusPresentation = {
  PENDING_PAYMENT: {
    label: "Payment pending",
    icon: Clock3,
    className: "border-[#F2B441]/25 bg-[#F2B441]/10 text-[#F7D28B]",
  },
  CONFIRMED: {
    label: "Confirmed",
    icon: CheckCircle2,
    className: "border-[#7FD1B9]/25 bg-[#7FD1B9]/10 text-[#A7E3D3]",
  },
  PAID_UNCONFIRMED: {
    label: "Paid, not confirmed",
    icon: CircleAlert,
    className: "border-[#F3B4AA]/25 bg-[#F3B4AA]/10 text-[#F3B4AA]",
  },
} satisfies Record<
  BookingSummary["status"],
  { label: string; icon: typeof Clock3; className: string }
>

function formatBookingDate(value: string) {
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value))
}

function PassengerBookings() {
  const [bookings, setBookings] = React.useState<BookingSummary[]>([])
  const [pagination, setPagination] =
    React.useState<BookingListResponse["pagination"] | null>(null)
  const [page, setPage] = React.useState(1)
  const [retryCount, setRetryCount] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    async function loadBookings() {
      setLoading(true)
      setLoadError(null)

      try {
        const query = new URLSearchParams({
          page: String(page),
          pageSize: "20",
          sort: "createdAt:desc",
        })
        const response = await fetch(`/api/v1/bookings?${query}`, {
          credentials: "same-origin",
          headers: { accept: "application/json" },
        })
        const body = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            errorMessage(body) ??
              `Could not load bookings (HTTP ${response.status}).`
          )
        }

        if (!isBookingListResponse(body)) {
          throw new Error("The booking list response was not in the expected format.")
        }

        if (!cancelled) {
          setBookings((current) =>
            page === 1 ? body.data : [...current, ...body.data]
          )
          setPagination(body.pagination)
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load your bookings. Try again."
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadBookings()
    return () => {
      cancelled = true
    }
  }, [page, retryCount])

  const retryLoading = () => setRetryCount((count) => count + 1)
  const statusLabel =
    pagination && pagination.totalItems === 1 ? "booking" : "bookings"

  return (
    <div className="flex flex-col gap-8">
      <header className="border-b border-white/10 pb-8">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
          Passenger account
        </p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance sm:text-4xl">
          My bookings
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8FA39B]">
          Your journeys and tickets, together in one place.
        </p>
      </header>

      {loadError ? (
        <div
          role="alert"
          className="flex flex-col gap-4 border border-[#F3B4AA]/20 bg-[#F3B4AA]/[0.05] p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm leading-relaxed text-[#F3B4AA]">{loadError}</p>
          <button
            type="button"
            onClick={retryLoading}
            className="w-fit rounded-lg border border-[#F3B4AA]/30 px-4 py-2 text-sm font-medium text-[#F4F1E8] transition-colors hover:bg-[#F3B4AA]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
          >
            Try again
          </button>
        </div>
      ) : null}

      {loading && bookings.length === 0 ? (
        <div
          role="status"
          aria-label="Loading bookings"
          className="flex flex-col gap-3"
        >
          {[0, 1].map((item) => (
            <div
              key={item}
              aria-hidden="true"
              className="h-48 animate-pulse border border-white/10 bg-white/[0.03] motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : null}

      {!loading && !loadError && bookings.length === 0 ? (
        <section
          aria-labelledby="booking-empty-heading"
          className="relative overflow-hidden border-y border-white/10 py-10 sm:py-14"
        >
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-6 w-px bg-[#7FD1B9]/25 sm:left-8"
          />
          <div className="relative flex max-w-xl items-start gap-5 pl-2 sm:pl-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#7FD1B9]/25 bg-[#7FD1B9]/[0.07] text-[#A7E3D3]">
              <TrainFront aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2
                id="booking-empty-heading"
                className="text-base font-medium text-[#F4F1E8]"
              >
                No bookings yet
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#8FA39B]">
                Your booking history will appear here after you book a train.
              </p>
              <Link
                href="/search"
                className="mt-5 inline-flex rounded-lg bg-[#F2B441] px-4 py-2.5 text-sm font-semibold text-[#08110F] transition-colors hover:bg-[#F7C567] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
              >
                Search trains
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {bookings.length > 0 ? (
        <section aria-labelledby="booking-list-heading" aria-busy={loading}>
          <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-white/10 pb-3">
            <h2
              id="booking-list-heading"
              className="text-base font-medium text-[#F4F1E8]"
            >
              Booking history
            </h2>
            <p className="text-sm text-[#8FA39B]">
              {pagination?.totalItems ?? bookings.length} {statusLabel}
            </p>
          </div>

          <ul className="flex flex-col gap-4">
            {bookings.map((booking) => {
              const status = statusPresentation[booking.status]
              const StatusIcon = status.icon

              return (
                <li key={booking.id}>
                  <article className="border border-white/10 border-l-2 border-l-[#F2B441]/70 bg-white/[0.025]">
                    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:px-6">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="grid size-10 shrink-0 place-items-center border border-white/10 bg-[#08110F] text-[#F2B441]">
                          <TrainFront aria-hidden="true" className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs text-[#8FA39B]">
                            {booking.bookingReference
                              ? "Booking reference"
                              : "Reference not assigned"}
                          </p>
                          {booking.bookingReference ? (
                            <h3 className="mt-1 break-all font-mono text-sm font-medium text-[#F4F1E8]">
                              {booking.bookingReference}
                            </h3>
                          ) : null}
                          <p className="mt-1 text-xs text-[#8FA39B]">
                            Booked {formatBookingDate(booking.createdAt)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex w-fit items-center gap-1.5 border px-2.5 py-1 text-xs font-medium ${status.className}`}
                      >
                        <StatusIcon aria-hidden="true" className="size-3.5" />
                        {status.label}
                      </span>
                    </div>

                    <div className="grid gap-5 border-t border-dashed border-white/10 px-5 py-5 sm:grid-cols-3 sm:px-6">
                      <div>
                        <p className="text-xs text-[#8FA39B]">Train ID</p>
                        <p className="mt-1 break-all font-mono text-xs text-[#D7E0DC]">
                          {booking.trainId}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#8FA39B]">
                          Passengers ({booking.quantity})
                        </p>
                        <ul className="mt-1 flex flex-col gap-1 text-sm text-[#D7E0DC]">
                          {booking.tickets.map((ticket, index) => (
                            <li key={`${booking.id}-${index}`}>
                              {ticket.passengerName}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs text-[#8FA39B]">Total paid</p>
                        <p className="mt-1 text-sm font-medium text-[#F4F1E8]">
                          {booking.totalPaid
                            ? formatFare(booking.totalPaid.amountMinor)
                            : "Not paid"}
                        </p>
                      </div>
                    </div>

                    {booking.status === "PAID_UNCONFIRMED" ? (
                      <p className="border-t border-[#F3B4AA]/15 bg-[#F3B4AA]/[0.04] px-5 py-4 text-sm leading-relaxed text-[#F3B4AA] sm:px-6">
                        Ticket is not available anymore. Your money will be
                        refunded in 48 hours.
                      </p>
                    ) : null}
                  </article>
                </li>
              )
            })}
          </ul>

          {pagination?.hasNext ? (
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={loading}
                className="rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F4F1E8] transition-colors hover:border-[#F2B441]/40 hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
              >
                {loading ? "Loading…" : "Load older bookings"}
              </button>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}

function StaffBookings() {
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

export function DashboardBookingsContent() {
  const { data: session, isPending } = authClient.useSession()
  const role = roleOf(session?.user)

  if (isPending) {
    return (
      <div
        aria-busy="true"
        className="h-48 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]"
      />
    )
  }

  return role === "PASSENGER" ? <PassengerBookings /> : <StaffBookings />
}

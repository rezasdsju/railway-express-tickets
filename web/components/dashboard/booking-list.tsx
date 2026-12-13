"use client"

import * as React from "react"
import {
  CheckCircle2,
  CircleAlert,
  Clock3,
  TrainFront,
} from "lucide-react"

import { BookingPagination } from "@/components/dashboard/booking-pagination"
import { isRecord, type BookingPagination as Pagination, type BookingSummary } from "@/lib/bookings"
import { formatFare } from "@/lib/train-format"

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

function isTrainLookup(value: unknown): value is {
  data: { _id: string; name: string; number: string }[]
} {
  if (!isRecord(value) || !Array.isArray(value.data)) return false

  return value.data.every(
    (train) =>
      isRecord(train) &&
      typeof train._id === "string" &&
      typeof train.name === "string" &&
      typeof train.number === "string"
  )
}

// Presentational staff booking table. The page loads the rows (and pagination)
// on the server and hands them over; no pagination controls exist yet.
export function BookingList({
  bookings,
  pagination,
}: {
  bookings: BookingSummary[]
  pagination: Pagination
}) {
  const [trainsById, setTrainsById] = React.useState<Record<string, string>>({})

  // Train names make the table readable; if this lookup fails the ids are
  // shown instead, so it never blocks the booking list.
  React.useEffect(() => {
    const controller = new AbortController()

    async function loadTrains() {
      try {
        const response = await fetch("/api/v1/trains", {
          credentials: "same-origin",
          headers: { accept: "application/json" },
          signal: controller.signal,
        })
        const body = await response.json().catch(() => null)

        if (!response.ok || !isTrainLookup(body)) return

        const map: Record<string, string> = {}
        for (const train of body.data) {
          map[train._id] = `${train.name} (${train.number})`
        }
        setTrainsById(map)
      } catch {
        // Keep the plain train ids.
      }
    }

    loadTrains()
    return () => controller.abort()
  }, [])

  const countLabel = pagination.totalItems === 1 ? "booking" : "bookings"

  return (
    <section aria-labelledby="all-bookings-heading">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-3">
        <h2
          id="all-bookings-heading"
          className="text-base font-medium text-[#F4F1E8]"
        >
          All bookings
        </h2>
        <p className="text-sm text-[#8FA39B]">
          {pagination.totalItems} {countLabel}
        </p>
      </div>

      {bookings.length > 0 ? (
        <div className="overflow-x-auto border border-white/10 bg-white/[0.02]">
          <table className="w-full min-w-[54rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 font-mono text-[10px] tracking-[0.18em] text-[#8FA39B] uppercase">
              <th scope="col" className="px-4 py-3 font-medium">
                Booked
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Status
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Passengers
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Train
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium">
                Amount
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Booking ID
              </th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => {
              const status = statusPresentation[booking.status]
              const StatusIcon = status.icon

              return (
                <tr
                  key={booking.id}
                  className="border-b border-white/[0.06] align-top last:border-b-0 hover:bg-white/[0.03]"
                >
                  <td className="px-4 py-4 whitespace-nowrap text-[#C7D4CF]">
                    {formatBookingDate(booking.createdAt)}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium ${status.className}`}
                    >
                      <StatusIcon aria-hidden="true" className="size-3.5" />
                      {status.label}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-[#D7E0DC]">
                    <p className="text-xs text-[#8FA39B]">
                      {booking.quantity}{" "}
                      {booking.quantity === 1 ? "ticket" : "tickets"}
                    </p>
                    <p className="mt-1">
                      {booking.tickets
                        .map((ticket) => ticket.passengerName)
                        .join(", ")}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-[#C7D4CF]">
                    {trainsById[booking.trainId] ?? (
                      <span className="font-mono text-xs">{booking.trainId}</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-right whitespace-nowrap text-[#F4F1E8]">
                    {booking.totalPaid
                      ? formatFare(booking.totalPaid.amountMinor)
                      : "Not paid"}
                  </td>
                  <td className="px-4 py-4">
                    <span className="font-mono text-xs break-all text-[#8FA39B]">
                      {booking.bookingReference ?? booking.id}
                    </span>
                  </td>
                </tr>
              )
            })}
            </tbody>
          </table>
        </div>
      ) : (

        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
          <TrainFront
            aria-hidden="true"
            className="mx-auto size-6 text-[#F2B441]"
          />
          <p className="mt-4 text-sm font-medium text-[#F4F1E8]">
            No bookings yet
          </p>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-[#8FA39B]">
            Reservations will appear here as passengers book trains.
          </p>
        </div>
      )}

      <BookingPagination pagination={pagination} />
    </section>
  )
}

import type { Metadata } from "next"
import { cookies } from "next/headers"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Clock, MapPin, Ticket, Users } from "lucide-react"

import { Navbar } from "@/components/site/navbar"
import { PayNowButton } from "@/components/site/pay-now-button"
import { isSearchTrain, type SearchTrain } from "@/components/site/train-results"
import { formatFare } from "@/lib/train-format"

export const metadata: Metadata = {
  title: "Payment — Railway Express",
  description: "Review your saved booking and continue to payment.",
}

const apiUrl = process.env.API_URL ?? "http://localhost:5000"
const BOOKING_ID_PATTERN = /^[a-fA-F0-9]{24}$/

type Booking = {
  id: string
  status: string
  quantity: number
  trainId: string
  tickets: { passengerName: string }[]
  createdAt: string
}

type BookingBody = {
  data?: unknown
  error?: { message?: unknown }
}

type BookingLoadResult =
  | { kind: "ok"; booking: Booking }
  | { kind: "not-found" }
  | { kind: "error"; message: string }

function isBooking(value: unknown): value is Booking {
  if (!value || typeof value !== "object") return false

  const booking = value as Record<string, unknown>
  const tickets = booking.tickets

  return (
    typeof booking.id === "string" &&
    typeof booking.status === "string" &&
    typeof booking.quantity === "number" &&
    typeof booking.trainId === "string" &&
    typeof booking.createdAt === "string" &&
    Array.isArray(tickets) &&
    tickets.every(
      (ticket) =>
        !!ticket &&
        typeof ticket === "object" &&
        typeof (ticket as Record<string, unknown>).passengerName === "string"
    )
  )
}

async function loadBooking(
  bookingId: string,
  cookie: string | null
): Promise<BookingLoadResult> {
  try {
    const response = await fetch(
      `${apiUrl}/api/v1/bookings/${encodeURIComponent(bookingId)}`,
      {
        headers: {
          accept: "application/json",
          ...(cookie ? { cookie } : {}),
        },
        cache: "no-store",
      }
    )

    if (response.status === 404) return { kind: "not-found" }

    const body = (await response.json().catch(() => null)) as
      | BookingBody
      | null

    if (!response.ok || !isBooking(body?.data)) {
      return {
        kind: "error",
        message:
          typeof body?.error?.message === "string"
            ? body.error.message
            : "Could not load this booking. Try again.",
      }
    }

    return { kind: "ok", booking: body.data }
  } catch {
    return {
      kind: "error",
      message: "Could not reach the booking service. Try again shortly.",
    }
  }
}

async function loadTrain(trainId: string): Promise<SearchTrain | null> {
  try {
    const response = await fetch(`${apiUrl}/api/v1/trains`, {
      headers: { accept: "application/json" },
      cache: "no-store",
    })
    const body = await response.json().catch(() => null)

    if (!response.ok || !Array.isArray(body?.data)) return null

    return (
      body.data.find(
        (value: unknown): value is SearchTrain =>
          isSearchTrain(value) && value._id === trainId
      ) ?? null
    )
  } catch {
    return null
  }
}

const statusLabels: Record<string, string> = {
  PENDING_PAYMENT: "Pending payment",
  CONFIRMED: "Confirmed",
  PAID_UNCONFIRMED: "Paid — awaiting confirmation",
}

function formatCreatedAt(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(date)
}

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ bookingId: string }>
}) {
  const { bookingId } = await params

  if (!BOOKING_ID_PATTERN.test(bookingId)) notFound()

  const cookieStore = await cookies()
  const result = await loadBooking(bookingId, cookieStore.toString())

  if (result.kind === "not-found") notFound()

  if (result.kind === "error") {
    return (
      <div className="min-h-svh bg-[#08110F]">
        <Navbar />
        <main className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
          <Link
            href="/search"
            className="inline-flex items-center gap-2 rounded-md text-sm text-[#8FA39B] transition-colors hover:text-[#F4F1E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to search results
          </Link>

          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-14 text-center">
            <p role="alert" className="text-sm text-[#F3B4AA]">
              {result.message}
            </p>
          </div>
        </main>
      </div>
    )
  }

  const { booking } = result
  const train = await loadTrain(booking.trainId)
  const statusLabel = statusLabels[booking.status] ?? booking.status
  const isPending = booking.status === "PENDING_PAYMENT"
  const totalMinor = train ? train.fare.amountMinor * booking.quantity : null

  return (
    <div className="min-h-svh bg-[#08110F]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:py-24">
        <Link
          href="/search"
          className="inline-flex items-center gap-2 rounded-md text-sm text-[#8FA39B] transition-colors hover:text-[#F4F1E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to search results
        </Link>

        <header className="mt-8 border-b border-white/10 pb-8">
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
            Payment
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance text-[#F4F1E8] sm:text-4xl">
            Review and pay
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8FA39B]">
            Check the booking details before continuing. Seats are confirmed
            only after payment succeeds.
          </p>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <div className="flex flex-col gap-6">
            <section
              aria-labelledby="trip-heading"
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
            >
              <h2
                id="trip-heading"
                className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase"
              >
                Trip
              </h2>

              {train ? (
                <>
                  <p className="mt-3 text-lg font-medium text-[#F4F1E8]">
                    {train.name}{" "}
                    <span className="font-mono text-sm text-[#7E938B]">
                      ({train.number})
                    </span>
                  </p>
                  <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <dt className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#8FA39B] uppercase">
                        <MapPin
                          aria-hidden="true"
                          className="size-3.5 text-[#F2B441]"
                        />
                        Route
                      </dt>
                      <dd className="mt-2 text-base text-[#F4F1E8]">
                        {train.origin} to {train.destination}
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#8FA39B] uppercase">
                        <Clock
                          aria-hidden="true"
                          className="size-3.5 text-[#F2B441]"
                        />
                        Schedule
                      </dt>
                      <dd className="mt-2 text-base tabular-nums text-[#F4F1E8]">
                        {train.departureTime}
                        <span className="px-1.5 text-[#7E938B]">to</span>
                        {train.arrivalTime}
                      </dd>
                      <p className="mt-1 text-xs text-[#7E938B]">
                        Bangladesh time (Asia/Dhaka)
                      </p>
                    </div>
                  </dl>
                </>
              ) : (
                <p className="mt-3 text-sm text-[#F3B4AA]">
                  The train details for this booking could not be loaded.
                </p>
              )}
            </section>

            <section
              aria-labelledby="passengers-heading"
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
            >
              <h2
                id="passengers-heading"
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase"
              >
                <Users aria-hidden="true" className="size-3.5" />
                Passengers
              </h2>
              <ul className="mt-4 flex flex-col gap-2">
                {booking.tickets.map((ticket, index) => (
                  <li
                    key={`${ticket.passengerName}-${index}`}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 text-sm text-[#F4F1E8]"
                  >
                    <span className="font-mono text-[10px] text-[#7E938B]">
                      {(index + 1).toString().padStart(2, "0")}
                    </span>
                    {ticket.passengerName}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="font-mono text-[9px] tracking-[0.18em] text-[#7E938B] uppercase">
              Booking
            </p>
            <p className="mt-2 font-mono text-sm break-all text-[#F4F1E8]">
              {booking.id}
            </p>

            <dl className="mt-5 flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#8FA39B]">Status</dt>
                <dd className="font-mono text-xs text-[#A7E3D3]">
                  {statusLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#8FA39B]">Created</dt>
                <dd className="text-right text-xs text-[#C7D4CF]">
                  {formatCreatedAt(booking.createdAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-[#8FA39B]">
                  <Ticket aria-hidden="true" className="size-3.5 text-[#F2B441]" />
                  Tickets
                </dt>
                <dd className="font-mono text-xs text-[#C7D4CF]">
                  {booking.quantity}
                </dd>
              </div>
              {train ? (
                <>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#8FA39B]">Fare per ticket</dt>
                    <dd className="font-mono text-xs text-[#C7D4CF]">
                      {formatFare(train.fare.amountMinor)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3">
                    <dt className="font-medium text-[#F4F1E8]">Total due</dt>
                    <dd className="font-mono text-base text-[#F7D28B]">
                      {totalMinor === null ? "—" : formatFare(totalMinor)}
                    </dd>
                  </div>
                </>
              ) : null}
            </dl>

            <div className="mt-6 border-t border-white/10 pt-5">
              {isPending ? (
                <PayNowButton bookingId={booking.id} />
              ) : (
                <p className="text-xs leading-relaxed text-[#7E938B]">
                  This booking is no longer awaiting payment.
                </p>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}

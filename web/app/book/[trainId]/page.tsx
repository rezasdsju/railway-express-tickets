import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, Clock, MapPin, Ticket, Users } from "lucide-react"

import { Navbar } from "@/components/site/navbar"
import { BookingForm } from "@/components/site/booking-form"
import { isSearchTrain, type SearchTrain } from "@/components/site/train-results"
import { formatFare, seatsRemaining } from "@/lib/train-format"

export const metadata: Metadata = {
  title: "Book a train — Railway Express",
  description: "Review your selected train and continue to booking.",
}

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

type SearchParams = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function buildReturnQuery(params: SearchParams) {
  const query = new URLSearchParams()
  const from = first(params.from)?.trim()
  const to = first(params.to)?.trim()
  const date = first(params.date)?.trim()

  if (from) query.set("from", from)
  if (to) query.set("to", to)
  if (date) query.set("date", date)

  const value = query.toString()
  return value ? `?${value}` : ""
}

type TrainLoadResult = {
  train: SearchTrain | null
  error?: string
}

async function loadTrain(trainId: string): Promise<TrainLoadResult> {
  try {
    const response = await fetch(`${apiUrl}/api/v1/trains`, {
      headers: { accept: "application/json" },
      cache: "no-store",
    })
    const body = await response.json().catch(() => null)

    if (!response.ok || !Array.isArray(body?.data)) {
      return {
        train: null,
        error: "Could not load the train details. Try again.",
      }
    }

    const train =
      body.data.find(
        (value: unknown): value is SearchTrain =>
          isSearchTrain(value) && value._id === trainId
      ) ?? null

    return { train }
  } catch {
    return {
      train: null,
      error: "Could not reach the train service. Try again shortly.",
    }
  }
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ trainId: string }>
  searchParams: Promise<SearchParams>
}) {
  const [{ trainId }, query] = await Promise.all([params, searchParams])
  const { train, error } = await loadTrain(trainId)
  const backHref = `/search${buildReturnQuery(query)}`

  if (!train && !error) notFound()

  return (
    <div className="min-h-svh bg-[#08110F]">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 rounded-md text-sm text-[#8FA39B] transition-colors hover:text-[#F4F1E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to search results
        </Link>

        {error || !train ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-14 text-center">
            <p role="alert" className="text-sm text-[#F3B4AA]">
              {error ?? "That train could not be found."}
            </p>
            <Link
              href={backHref}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#F2B441] px-4 py-2 text-sm font-semibold text-[#08110F] hover:bg-[#F7C567]"
            >
              Back to search results
            </Link>
          </div>
        ) : (
          <>
            <header className="mt-8 border-b border-white/10 pb-8">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
                Booking
              </p>
              <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance text-[#F4F1E8] sm:text-4xl">
                Book your seat
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#8FA39B]">
                {train.name}{" "}
                <span className="font-mono text-[#7E938B]">({train.number})</span>
              </p>
            </header>

            <section
              aria-label="Selected train"
              className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
            >
              <dl className="grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#8FA39B] uppercase">
                    <MapPin aria-hidden="true" className="size-3.5 text-[#F2B441]" />
                    Route
                  </dt>
                  <dd className="mt-2 flex items-center gap-2 text-base text-[#F4F1E8]">
                    {train.origin}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 text-[#F2B441]"
                    />
                    {train.destination}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#8FA39B] uppercase">
                    <Clock aria-hidden="true" className="size-3.5 text-[#F2B441]" />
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
                <div>
                  <dt className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#8FA39B] uppercase">
                    <Ticket aria-hidden="true" className="size-3.5 text-[#F2B441]" />
                    Fare
                  </dt>
                  <dd className="mt-2 font-mono text-base text-[#F7D28B]">
                    {formatFare(train.fare.amountMinor)}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#8FA39B] uppercase">
                    <Users aria-hidden="true" className="size-3.5 text-[#F2B441]" />
                    Seats
                  </dt>
                  <dd className="mt-2 text-base text-[#F4F1E8]">
                    {seatsRemaining(train)} of {train.capacity} available
                  </dd>
                  <p className="mt-1 text-xs text-[#7E938B]">
                    Advisory until payment succeeds.
                  </p>
                </div>
              </dl>
            </section>

            <BookingForm
              trainId={train._id}
              fareAmountMinor={train.fare.amountMinor}
              seatsAvailable={seatsRemaining(train)}
            />
          </>
        )}
      </main>
    </div>
  )
}

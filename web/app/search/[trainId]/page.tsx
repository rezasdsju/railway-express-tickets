import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  Ticket,
  TrainFront,
  Users,
} from "lucide-react"

import { Navbar } from "@/components/site/navbar"
import {
  formatFare,
  isSearchTrain,
  type SearchTrain,
} from "@/components/site/train-results"

export const metadata: Metadata = {
  title: "Train details — Railway Express",
  description: "Review the selected train before continuing to booking.",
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

function DetailCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof TrainFront
  label: string
  value: React.ReactNode
  hint?: string
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#8FA39B] uppercase">
        <Icon aria-hidden="true" className="size-3.5 text-[#F2B441]" />
        {label}
      </p>
      <p className="mt-3 text-lg font-medium text-[#F4F1E8]">{value}</p>
      {hint ? (
        <p className="mt-1.5 text-xs leading-relaxed text-[#7E938B]">{hint}</p>
      ) : null}
    </div>
  )
}

export default async function TrainDetailsPage({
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
          Back to results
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
              Back to results
            </Link>
          </div>
        ) : (
          <>
            <header className="mt-8 border-b border-white/10 pb-8">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
                Train details
              </p>
              <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance text-[#F4F1E8] sm:text-4xl">
                {train.name}
              </h1>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#8FA39B]">
                <span className="font-mono tracking-[0.08em]">{train.number}</span>
                <span aria-hidden="true" className="text-[#7E938B]/50">
                  /
                </span>
                <span className="inline-flex items-center gap-2">
                  {train.origin}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-3.5 text-[#F2B441]"
                  />
                  {train.destination}
                </span>
              </p>
            </header>

            <section
              aria-label="Train information"
              className="mt-8 grid gap-4 sm:grid-cols-2"
            >
              <DetailCard
                icon={MapPin}
                label="Route"
                value={
                  <span className="inline-flex items-center gap-2">
                    {train.origin}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 text-[#F2B441]"
                    />
                    {train.destination}
                  </span>
                }
              />
              <DetailCard
                icon={Clock}
                label="Schedule"
                value={
                  <span className="tabular-nums">
                    {train.departureTime}
                    <span className="px-1.5 text-[#7E938B]">to</span>
                    {train.arrivalTime}
                  </span>
                }
                hint="Bangladesh time (Asia/Dhaka)"
              />
              <DetailCard
                icon={Ticket}
                label="Fare"
                value={
                  <span className="font-mono text-[#F7D28B]">
                    {formatFare(train.fare.amountMinor)}
                  </span>
                }
                hint="Per ticket, in Bangladeshi taka."
              />
              <DetailCard
                icon={Users}
                label="Seats"
                value={`${Math.max(
                  0,
                  train.capacity - (train.confirmedCount ?? 0)
                )} of ${train.capacity} available`}
                hint="Availability is advisory until payment succeeds."
              />
            </section>

            <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-white/10 pt-8">
              <button
                type="button"
                disabled
                className="inline-flex h-11 cursor-not-allowed items-center gap-2 rounded-xl bg-[#F2B441]/40 px-5 text-sm font-semibold text-[#08110F]/60"
              >
                Continue to booking
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
              <p className="text-xs leading-relaxed text-[#7E938B]">
                Booking is not available yet.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

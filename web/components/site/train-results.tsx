import Link from "next/link"
import { ArrowRight, TrainFront } from "lucide-react"

import {
  formatFare,
  journeyDuration,
  seatsRemaining,
} from "@/lib/train-format"

export type SearchTrain = {
  _id: string
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: { amountMinor: number; currency: "BDT" }
  capacity: number
  confirmedCount?: number
}

export function isSearchTrain(value: unknown): value is SearchTrain {
  if (!value || typeof value !== "object") return false

  const train = value as Record<string, unknown>
  const fare = train.fare

  return (
    typeof train._id === "string" &&
    typeof train.name === "string" &&
    typeof train.number === "string" &&
    typeof train.origin === "string" &&
    typeof train.destination === "string" &&
    typeof train.departureTime === "string" &&
    typeof train.arrivalTime === "string" &&
    typeof train.capacity === "number" &&
    !!fare &&
    typeof fare === "object" &&
    typeof (fare as Record<string, unknown>).amountMinor === "number" &&
    (fare as Record<string, unknown>).currency === "BDT"
  )
}

export function TrainResults({
  trains,
  error,
  returnQuery = "",
}: {
  trains: SearchTrain[] | null
  error?: string
  returnQuery?: string
}) {
  return (
    <section aria-labelledby="results-heading" className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-5">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
            Schedule
          </p>
          <h2
            id="results-heading"
            className="mt-2 text-2xl font-medium tracking-[-0.02em] text-[#F4F1E8]"
          >
            Available trains
          </h2>
        </div>
        {trains ? (
          <span
            role="status"
            className="rounded-full border border-[#7FD1B9]/25 bg-[#7FD1B9]/10 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#A7E3D3] uppercase"
          >
            {trains.length} {trains.length === 1 ? "train" : "trains"} found
          </span>
        ) : null}
      </div>

      {error ? (
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-12 text-center sm:px-8">
          <p role="alert" className="text-sm text-[#F3B4AA]">
            {error}
          </p>
          <p className="mt-2 text-xs text-[#7E938B]">
            Refresh the page to try loading the schedule again.
          </p>
        </div>
      ) : !trains || trains.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-14 text-center">
          <span className="grid size-12 place-items-center rounded-xl border border-[#F2B441]/20 bg-[#F2B441]/[0.07] text-[#F2B441]">
            <TrainFront aria-hidden="true" className="size-5" />
          </span>
          <h3 className="mt-5 text-base font-medium text-[#F4F1E8]">
            No trains available
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#8FA39B]">
            There are no scheduled trains to show right now.
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-6 grid gap-3">
            {trains.map((train) => {
              const duration = journeyDuration(
                train.departureTime,
                train.arrivalTime
              )
              const seats = seatsRemaining(train)

              return (
                <li key={train._id}>
                  <article
                    aria-labelledby={`train-${train._id}`}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors hover:border-[#F2B441]/35 hover:bg-white/[0.05] focus-within:border-[#F2B441]/35"
                  >
                    <div className="grid sm:grid-cols-[7.5rem_minmax(0,1fr)]">
                      <div className="flex items-center justify-between gap-3 border-b border-dashed border-white/15 px-4 py-3 sm:flex-col sm:items-start sm:justify-center sm:border-r sm:border-b-0 sm:px-5 sm:py-5">
                        <span className="font-mono text-[9px] tracking-[0.2em] text-[#7E938B] uppercase">
                          Departs
                        </span>
                        <p className="font-mono text-[1.65rem] leading-none font-medium tracking-[-0.02em] tabular-nums text-[#F4F1E8] sm:text-[1.8rem]">
                          {train.departureTime}
                        </p>
                      </div>

                      <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5">
                        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                          <h3
                            id={`train-${train._id}`}
                            className="min-w-0 text-base font-medium text-[#F4F1E8]"
                          >
                            {train.name}
                          </h3>
                          <span className="shrink-0 rounded-md border border-white/15 bg-[#08110F]/60 px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-[#C7D4CF]">
                            {train.number}
                          </span>
                        </div>

                        <div className="flex min-w-0 items-center gap-3">
                          <span className="max-w-[42%] truncate text-sm text-[#C7D4CF]">
                            {train.origin}
                          </span>
                          <span
                            aria-hidden="true"
                            className="relative h-px min-w-8 flex-1 bg-white/15"
                          >
                            <span className="absolute top-1/2 right-0 size-1.5 -translate-y-1/2 rotate-45 border-t border-r border-[#F2B441]" />
                          </span>
                          <span className="max-w-[42%] truncate text-sm font-medium text-[#F4F1E8]">
                            {train.destination}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.06em] text-[#8FA39B] uppercase">
                          <span>
                            Arrives {train.arrivalTime}
                            {duration.overnight ? " next day" : ""}
                          </span>
                          {duration.label ? (
                            <>
                              <span
                                aria-hidden="true"
                                className="text-[#7E938B]/40"
                              >
                                /
                              </span>
                              <span>{duration.label}</span>
                            </>
                          ) : null}
                          <span
                            aria-hidden="true"
                            className="text-[#7E938B]/40"
                          >
                            /
                          </span>
                          <span>{seats} seats left</span>
                        </div>

                        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-3.5">
                          <div>
                            <p className="font-mono text-[9px] tracking-[0.18em] text-[#7E938B] uppercase">
                              Fare
                            </p>
                            <p className="mt-1 font-mono text-base tabular-nums text-[#F7D28B]">
                              {formatFare(train.fare.amountMinor)}
                            </p>
                          </div>
                          <Link
                            href={`/book/${train._id}${returnQuery}`}
                            aria-label={`Book this train: ${train.name} ${train.number}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#F2B441]/30 bg-[#F2B441]/10 px-3.5 py-2 text-xs font-semibold text-[#F7D28B] transition-colors group-hover:border-[#F2B441]/50 hover:bg-[#F2B441]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
                          >
                            Book this train
                            <ArrowRight
                              aria-hidden="true"
                              className="size-3.5"
                            />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 px-1 text-xs text-[#7E938B]">
            Showing trains for the selected route. Trains run daily, so the
            travel date does not narrow the schedule yet. Times are Bangladesh
            time, and remaining seats are advisory until payment succeeds.
          </p>
        </>
      )}
    </section>
  )
}

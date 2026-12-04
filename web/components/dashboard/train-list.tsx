"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Eye, Pencil, Plus, TrainFront, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

type TrainSummary = {
  _id: string
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: { amountMinor: number; currency: "BDT" }
  capacity: 100
}

function isTrainSummary(value: unknown): value is TrainSummary {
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
    train.capacity === 100 &&
    !!fare &&
    typeof fare === "object" &&
    typeof (fare as Record<string, unknown>).amountMinor === "number" &&
    (fare as Record<string, unknown>).currency === "BDT"
  )
}

function formatFare(amountMinor: number) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: "BDT",
    currencyDisplay: "code",
  }).format(amountMinor / 100)
}

function NewTrainLink({ secondary = false }: { secondary?: boolean }) {
  return (
    <Link
      href="/dashboard/trains/new"
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors",
        secondary
          ? "border border-white/15 bg-white/[0.03] text-[#F4F1E8] hover:border-white/25 hover:bg-white/[0.07]"
          : "bg-[#F2B441] text-[#08110F] hover:bg-[#F7C567]",
        focusRing
      )}
    >
      <Plus aria-hidden="true" className="size-4" />
      New train
    </Link>
  )
}

export function TrainList() {
  const [trains, setTrains] = React.useState<TrainSummary[] | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false

    async function loadTrains() {
      setLoadError(null)

      try {
        const response = await fetch("/api/v1/trains", {
          headers: { accept: "application/json" },
        })
        const body = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            body?.error?.message ?? "Could not load trains. Try again."
          )
        }

        if (
          !Array.isArray(body?.data) ||
          !body.data.every(isTrainSummary)
        ) {
          throw new Error("The train list response was not in the expected format.")
        }

        if (!cancelled) setTrains(body.data)
      } catch (error) {
        if (!cancelled) {
          setTrains(null)
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load trains. Try again."
          )
        }
      }
    }

    loadTrains()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  return (
    <section aria-labelledby="trains-heading" aria-busy={trains === null && !loadError}>
      <header className="flex flex-col gap-5 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
            Train catalog
          </p>
          <h1
            id="trains-heading"
            className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance sm:text-4xl"
          >
            Trains
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8FA39B]">
            Review routes, departure times, and fares. Capacity is fixed at 100
            seats per train.
          </p>
        </div>
        <NewTrainLink />
      </header>

      <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-sm font-medium text-[#F4F1E8]">All trains</h2>
            <p className="mt-1 text-xs text-[#8FA39B]">
              {trains === null
                ? "Train schedules and fares"
                : `${trains.length} ${trains.length === 1 ? "train" : "trains"}`}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={trains === null && !loadError}
            className={cn(
              "h-9 rounded-lg px-3 text-xs text-[#C7D4CF] hover:bg-white/5 hover:text-[#F4F1E8]",
              focusRing
            )}
          >
            Refresh list
          </Button>
        </div>

        {loadError ? (
          <div className="px-5 py-12 text-center sm:px-8">
            <p role="alert" className="text-sm text-[#F3B4AA]">
              {loadError}
            </p>
            <Button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className={cn(
                "mt-4 h-10 rounded-lg bg-[#F2B441] px-4 text-sm font-semibold text-[#08110F] hover:bg-[#F7C567]",
                focusRing
              )}
            >
              Try again
            </Button>
          </div>
        ) : trains === null ? (
          <div aria-label="Loading trains" className="divide-y divide-white/5">
            {[0, 1, 2].map((row) => (
              <div key={row} aria-hidden="true" className="flex gap-5 px-5 py-5 sm:px-6">
                <span className="h-10 w-10 animate-pulse rounded-xl bg-white/10" />
                <span className="flex flex-1 flex-col justify-center gap-2">
                  <span className="h-3 w-36 animate-pulse rounded-full bg-white/10" />
                  <span className="h-2.5 w-56 max-w-full animate-pulse rounded-full bg-white/5" />
                </span>
              </div>
            ))}
          </div>
        ) : trains.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-xl border border-[#F2B441]/20 bg-[#F2B441]/[0.07] text-[#F2B441]">
              <TrainFront aria-hidden="true" className="size-5" />
            </span>
            <h3 className="mt-5 text-base font-medium text-[#F4F1E8]">
              No trains yet
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#8FA39B]">
              Add a route and schedule to start building your train catalog.
            </p>
            <div className="mt-5">
              <NewTrainLink secondary />
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead className="bg-white/[0.02]">
                <tr className="font-mono text-[9px] tracking-[0.16em] text-[#7E938B] uppercase">
                  <th scope="col" className="px-5 py-3 font-medium sm:px-6">
                    Train
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Route
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Schedule
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Fare
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Capacity
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-medium sm:px-6">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {trains.map((train) => (
                  <tr key={train._id} className="align-middle">
                    <th scope="row" className="px-5 py-4 font-normal sm:px-6">
                      <p className="text-sm font-medium text-[#F4F1E8]">
                        {train.name}
                      </p>
                      <p className="mt-1 font-mono text-[10px] tracking-[0.08em] text-[#8FA39B]">
                        {train.number}
                      </p>
                    </th>
                    <td className="px-4 py-4 text-sm text-[#C7D4CF]">
                      <span className="inline-flex items-center gap-2 whitespace-nowrap">
                        {train.origin}
                        <ArrowRight
                          aria-hidden="true"
                          className="size-3.5 text-[#F2B441]"
                        />
                        {train.destination}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm tabular-nums text-[#F4F1E8]">
                        {train.departureTime}
                        <span className="px-1.5 text-[#7E938B]">to</span>
                        {train.arrivalTime}
                      </p>
                      <p className="mt-1 text-[10px] text-[#7E938B]">
                        Bangladesh time
                      </p>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs tabular-nums text-[#F7D28B]">
                      {formatFare(train.fare.amountMinor)}
                    </td>
                    <td className="px-4 py-4 text-sm text-[#C7D4CF]">
                      {train.capacity} seats
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled
                          aria-label={`View details for ${train.name} (not available yet)`}
                          title="Details are not available yet"
                          className="text-[#8FA39B]"
                        >
                          <Eye aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled
                          aria-label={`Edit ${train.name} (not available yet)`}
                          title="Editing is not available yet"
                          className="text-[#8FA39B]"
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled
                          aria-label={`Delete ${train.name} (not available yet)`}
                          title="Deleting is not available yet"
                          className="text-[#8FA39B]"
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-white/10 px-5 py-3 text-xs text-[#7E938B] sm:px-6">
              Details, editing, and deletion are not available yet.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

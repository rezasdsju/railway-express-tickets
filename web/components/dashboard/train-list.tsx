"use client"

import * as React from "react"
import Link from "next/link"
import { Eye, Pencil, Plus, Ticket, TrainFront, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  formatFare,
  journeyDuration,
} from "@/lib/train-format"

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
  confirmedCount?: number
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
          <div
            aria-label="Loading trains"
            className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5"
          >
            {[0, 1, 2, 3].map((card) => (
              <div
                key={card}
                aria-hidden="true"
                className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="h-3 w-32 animate-pulse rounded-full bg-white/10" />
                  <span className="h-5 w-14 animate-pulse rounded-full bg-white/10" />
                </div>
                <span className="mt-4 block h-2.5 w-44 max-w-full animate-pulse rounded-full bg-white/5" />
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
                  <span className="h-6 animate-pulse rounded bg-white/5" />
                  <span className="h-6 animate-pulse rounded bg-white/5" />
                  <span className="h-6 animate-pulse rounded bg-white/5" />
                </div>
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
          <>
            <ul className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
              {trains.map((train) => {
                const duration = journeyDuration(
                  train.departureTime,
                  train.arrivalTime
                )

                return (
                  <li key={train._id}>
                    <article className="flex h-full flex-col rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-white/20">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-medium text-[#F4F1E8]">
                            {train.name}
                          </h3>
                          <span className="mt-1.5 inline-block rounded-md border border-white/15 bg-[#08110F]/60 px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-[#C7D4CF]">
                            {train.number}
                          </span>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-mono text-lg leading-none tabular-nums text-[#F4F1E8]">
                            {train.departureTime}
                          </p>
                          <p className="mt-1 font-mono text-[9px] tracking-[0.16em] text-[#7E938B] uppercase">
                            Departs
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex min-w-0 items-center gap-3">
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

                      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
                        <div>
                          <dt className="font-mono text-[9px] tracking-[0.16em] text-[#7E938B] uppercase">
                            Arrives
                          </dt>
                          <dd className="mt-1 text-xs tabular-nums text-[#C7D4CF]">
                            {train.arrivalTime}
                            {duration.overnight ? (
                              <span className="ml-1 text-[10px] text-[#7E938B]">
                                next day
                              </span>
                            ) : null}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[9px] tracking-[0.16em] text-[#7E938B] uppercase">
                            Journey
                          </dt>
                          <dd className="mt-1 text-xs tabular-nums text-[#C7D4CF]">
                            {duration.label ?? "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[9px] tracking-[0.16em] text-[#7E938B] uppercase">
                            Fare
                          </dt>
                          <dd className="mt-1 font-mono text-xs tabular-nums text-[#F7D28B]">
                            {formatFare(train.fare.amountMinor)}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                        <p className="text-xs text-[#8FA39B]">
                          {train.capacity} seats
                        </p>
                        <div className="flex gap-1">
                          <Link
                            href={`/dashboard/trains/${train._id}/tickets`}
                            aria-label={`View tickets for ${train.name}`}
                            title="View tickets"
                            className={cn(
                              "inline-flex size-7 items-center justify-center rounded-lg text-[#C7D4CF] transition-colors hover:bg-white/5 hover:text-[#F4F1E8]",
                              focusRing
                            )}
                          >
                            <Ticket aria-hidden="true" className="size-3.5" />
                          </Link>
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
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
            <p className="border-t border-white/10 px-5 py-3 text-xs text-[#7E938B] sm:px-6">
              Details, editing, and deletion are not available yet.
            </p>
          </>
        )}
      </div>
    </section>
  )
}

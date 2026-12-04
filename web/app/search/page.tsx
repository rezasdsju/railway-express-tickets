import type { Metadata } from "next"

import { Navbar } from "@/components/site/navbar"
import {
  isSearchTrain,
  TrainResults,
  type SearchTrain,
} from "@/components/site/train-results"
import {
  TrainSearchForm,
  type TrainSearchValues,
} from "@/components/site/train-search-form"

export const metadata: Metadata = {
  title: "Search trains — Railway Express",
  description: "Search trains by departure station, destination, and travel date.",
}

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

type SearchParams = {
  from?: string | string[]
  to?: string | string[]
  date?: string | string[]
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function buildTrainsUrl(params: SearchParams) {
  const url = new URL("/api/v1/trains", apiUrl)
  const origin = first(params.from)?.trim()
  const destination = first(params.to)?.trim()
  const date = first(params.date)?.trim()

  if (origin) url.searchParams.set("origin", origin)
  if (destination) url.searchParams.set("destination", destination)
  if (date) url.searchParams.set("departureDate", date)

  return url
}

function buildReturnQuery(params: SearchParams) {
  const query = new URLSearchParams()
  const origin = first(params.from)?.trim()
  const destination = first(params.to)?.trim()
  const date = first(params.date)?.trim()

  if (origin) query.set("from", origin)
  if (destination) query.set("to", destination)
  if (date) query.set("date", date)

  const value = query.toString()
  return value ? `?${value}` : ""
}

type TrainLoadResult = {
  trains: SearchTrain[] | null
  error?: string
}

async function loadTrains(params: SearchParams): Promise<TrainLoadResult> {
  try {
    const response = await fetch(buildTrainsUrl(params), {
      headers: { accept: "application/json" },
      cache: "no-store",
    })
    const body = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        trains: null,
        error:
          body?.error?.message ?? "Could not load the train schedule. Try again.",
      }
    }

    if (!Array.isArray(body?.data) || !body.data.every(isSearchTrain)) {
      return {
        trains: null,
        error: "The train schedule was not in the expected format.",
      }
    }

    return { trains: body.data }
  } catch {
    return {
      trains: null,
      error: "Could not reach the train service. Try again shortly.",
    }
  }
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const { trains, error } = await loadTrains(params)

  const defaultValues: TrainSearchValues = {
    from: first(params.from),
    to: first(params.to),
    date: first(params.date),
  }

  return (
    <div className="min-h-svh bg-[#08110F]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
          Train search
        </p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance text-[#F4F1E8] sm:text-4xl">
          Search trains
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8FA39B]">
          Choose a route and travel date to narrow down the schedule.
        </p>

        <TrainSearchForm defaultValues={defaultValues} className="mt-8" />

        <TrainResults
          trains={trains}
          error={error}
          returnQuery={buildReturnQuery(params)}
        />
      </main>
    </div>
  )
}

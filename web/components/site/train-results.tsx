import Link from "next/link"
import { ArrowRight, TrainFront } from "lucide-react"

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

export function formatFare(amountMinor: number) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: "BDT",
    currencyDisplay: "code",
  }).format(amountMinor / 100)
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

      <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        {error ? (
          <div className="px-5 py-12 text-center sm:px-8">
            <p role="alert" className="text-sm text-[#F3B4AA]">
              {error}
            </p>
            <p className="mt-2 text-xs text-[#7E938B]">
              Refresh the page to try loading the schedule again.
            </p>
          </div>
        ) : !trains || trains.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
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
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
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
                  <th scope="col" className="px-5 py-3 font-medium sm:px-6">
                    Seats
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-medium sm:px-6">
                    Select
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
                    <td className="px-5 py-4 text-sm text-[#C7D4CF] sm:px-6">
                      {train.capacity}
                    </td>
                    <td className="px-5 py-4 text-right sm:px-6">
                      <Link
                        href={`/search/${train._id}${returnQuery}`}
                        aria-label={`Select ${train.name} ${train.number}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#F2B441]/30 bg-[#F2B441]/10 px-3 py-1.5 text-xs font-semibold text-[#F7D28B] transition-colors hover:border-[#F2B441]/50 hover:bg-[#F2B441]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"
                      >
                        Select
                        <ArrowRight aria-hidden="true" className="size-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-white/10 px-5 py-3 text-xs text-[#7E938B] sm:px-6">
              Showing trains for the selected route. Trains run daily, so the
              travel date does not narrow the schedule yet.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

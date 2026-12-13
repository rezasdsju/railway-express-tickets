import type { Metadata } from "next"
import { cookies } from "next/headers"

import { BookingList } from "@/components/dashboard/booking-list"
import { PassengerBookings } from "@/components/dashboard/bookings-content"
import { roleOf, type UserRole } from "@/lib/roles"
import { loadBookings } from "./booking-data"

export const metadata: Metadata = {
  title: "Bookings — Railway Express",
  description: "Review your confirmed journeys or staff booking records.",
}

const apiUrl = process.env.API_URL ?? "http://localhost:5000"
const DEFAULT_PAGE_SIZE = 20

// The proxy already guarantees a signed-in user with dashboard access, so a
// failed lookup falls back to the passenger view instead of blocking the page.
async function currentRole(): Promise<UserRole> {
  const cookie = (await cookies()).toString()
  if (!cookie) return "PASSENGER"

  try {
    const response = await fetch(`${apiUrl}/api/auth/get-session`, {
      cache: "no-store",
      headers: { cookie },
    })
    if (!response.ok) return "PASSENGER"

    const body = (await response.json()) as { user?: unknown } | null
    return roleOf(body?.user)
  } catch {
    return "PASSENGER"
  }
}

function positiveInteger(
  value: string | string[] | undefined,
  fallback: number,
  maximum?: number
) {
  const single = Array.isArray(value) ? value[0] : value
  if (typeof single !== "string" || !/^\d+$/.test(single)) return fallback

  const parsed = Number(single)
  if (!Number.isSafeInteger(parsed) || parsed < 1) return fallback

  return maximum !== undefined && parsed > maximum ? maximum : parsed
}

export default async function DashboardBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; pageSize?: string | string[] }>
}) {
  const role = await currentRole()

  if (role === "PASSENGER") {
    return <PassengerBookings />
  }

  const params = await searchParams
  const page = positiveInteger(params.page, 1)
  const pageSize = positiveInteger(params.pageSize, DEFAULT_PAGE_SIZE, 100)

  let result = await loadBookings(page, pageSize)

  // A hand-edited URL past the last page would otherwise show an empty table.
  if (
    result.ok &&
    result.pagination.totalPages > 0 &&
    page > result.pagination.totalPages
  ) {
    result = await loadBookings(result.pagination.totalPages, pageSize)
  }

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
          Every booking across the network, newest first.
        </p>
      </header>

      {result.ok ? (
        <BookingList
          bookings={result.bookings}
          pagination={result.pagination}
        />
      ) : (
        <div
          role="alert"
          className="border border-[#F3B4AA]/20 bg-[#F3B4AA]/[0.05] p-5"
        >
          <p className="text-sm leading-relaxed text-[#F3B4AA]">
            {result.error}
          </p>
        </div>
      )}
    </div>
  )
}

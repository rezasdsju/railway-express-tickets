import { cookies } from "next/headers"

import {
  errorMessage,
  isBookingListResponse,
  type BookingPagination,
  type BookingSummary,
} from "@/lib/bookings"

const apiUrl = process.env.API_URL ?? "http://localhost:5000"

export type LoadBookingsResult =
  | {
      ok: true
      bookings: BookingSummary[]
      pagination: BookingPagination
    }
  | { ok: false; error: string }

// Server-side read of one booking page for the signed-in user. The API scopes
// the rows from the session: Passengers only ever get their own bookings,
// while Operators and Admins get every booking on the network.
export async function loadBookings(
  page: number,
  pageSize: number
): Promise<LoadBookingsResult> {
  const cookie = (await cookies()).toString()
  const query = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    sort: "createdAt:desc",
  })

  try {
    const response = await fetch(`${apiUrl}/api/v1/bookings?${query}`, {
      cache: "no-store",
      headers: {
        accept: "application/json",
        ...(cookie ? { cookie } : {}),
      },
    })
    const body = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        ok: false,
        error:
          errorMessage(body) ??
          `Could not load bookings (HTTP ${response.status}).`,
      }
    }

    if (!isBookingListResponse(body)) {
      return {
        ok: false,
        error: "The booking list response was not in the expected format.",
      }
    }

    return { ok: true, bookings: body.data, pagination: body.pagination }
  } catch {
    return {
      ok: false,
      error: "Could not reach the booking service. Try again.",
    }
  }
}

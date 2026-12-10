import { bookingsCollection, type BookingStatus } from "../booking/booking.model.ts"

const LAST_7_DAYS_MS = 7 * 24 * 60 * 60 * 1000

export type BookingStatusCounts = Record<BookingStatus, number>

export type OverviewStats = {
  bookings: {
    total: number
    last7Days: number
    byStatus: BookingStatusCounts
  }
  tickets: { confirmed: number }
  revenue: { amountMinor: number; currency: "BDT" }
}

type OverviewFacet = {
  total: { bookings: number }[]
  byStatus: { _id: string; bookings: number }[]
  confirmed: { tickets: number; revenueMinor: number }[]
  last7Days: { bookings: number }[]
}

// One bookings aggregation; no $lookup or cross-collection joins yet.
const getOverviewStats = async (): Promise<OverviewStats> => {
  const [result] = await bookingsCollection
    .aggregate<OverviewFacet>([
      {
        $facet: {
          total: [{ $count: "bookings" }],
          byStatus: [{ $group: { _id: "$status", bookings: { $sum: 1 } } }],
          confirmed: [
            { $match: { status: "CONFIRMED" } },
            {
              $group: {
                _id: null,
                tickets: { $sum: "$quantity" },
                revenueMinor: { $sum: "$totalPaid.amountMinor" },
              },
            },
          ],
          last7Days: [
            {
              $match: {
                createdAt: { $gte: new Date(Date.now() - LAST_7_DAYS_MS) },
              },
            },
            { $count: "bookings" },
          ],
        },
      },
    ])
    .toArray()

  const byStatus: BookingStatusCounts = {
    PENDING_PAYMENT: 0,
    CONFIRMED: 0,
    PAID_UNCONFIRMED: 0,
  }
  for (const entry of result?.byStatus ?? []) {
    if (entry._id in byStatus) {
      byStatus[entry._id as BookingStatus] = entry.bookings
    }
  }

  return {
    bookings: {
      total: result?.total[0]?.bookings ?? 0,
      last7Days: result?.last7Days[0]?.bookings ?? 0,
      byStatus,
    },
    tickets: {
      confirmed: result?.confirmed[0]?.tickets ?? 0,
    },
    revenue: {
      amountMinor: result?.confirmed[0]?.revenueMinor ?? 0,
      currency: "BDT",
    },
  }
}

export default {
  getOverviewStats,
}

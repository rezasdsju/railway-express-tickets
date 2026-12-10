import { ObjectId } from "mongodb"

import { db } from "../../config/db.ts"

export const BOOKING_STATUSES = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PAID_UNCONFIRMED",
] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export type Ticket = {
  passengerName: string
}

export type Money = {
  amountMinor: number
  currency: "BDT"
}

export type RefundNotice = {
  code: "REFUND_48H"
  shownAt: Date
}

// Mirrors docs/database/COLLECTION_SCHEMAS.md §3.2. A booking is created as
// PENDING_PAYMENT (the unpaid state) and only payment success may advance it.
export type Booking = {
  _id: ObjectId
  userId: string
  trainId: ObjectId
  providerTransactionId: string
  status: BookingStatus
  quantity: number
  tickets: Ticket[]
  totalPaid: Money | null
  bookingReference: string | null
  paymentSucceededAt: Date | null
  confirmedAt: Date | null
  refundNotice: RefundNotice | null
  createdAt: Date
  updatedAt: Date
}

export type BookingSummary = {
  id: string
  userId: string
  trainId: string
  status: BookingStatus
  quantity: number
  tickets: Ticket[]
  totalPaid: Money | null
  bookingReference: string | null
  createdAt: string
  updatedAt: string
}

export const bookingsCollection = db.collection<Booking>("bookings")

// providerTransactionId is the callback correlation key and idempotency guard
// (docs/database/INDEX_STRATEGY.md §3.2). The index is idempotent to create.
void bookingsCollection
  .createIndex({ providerTransactionId: 1 }, { unique: true })
  .catch((error) => {
    console.error("Could not ensure the bookings index:", error)
  })

void bookingsCollection
  .createIndex({ userId: 1, createdAt: -1 })
  .catch((error) => {
    console.error("Could not ensure the passenger booking history index:", error)
  })

export function toBookingSummary(booking: Booking): BookingSummary {
  return {
    id: booking._id.toHexString(),
    userId: booking.userId,
    trainId: booking.trainId.toHexString(),
    status: booking.status,
    quantity: booking.quantity,
    tickets: booking.tickets,
    totalPaid: booking.totalPaid,
    bookingReference: booking.bookingReference,
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
  }
}

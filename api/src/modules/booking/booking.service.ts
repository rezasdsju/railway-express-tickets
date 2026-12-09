import { randomUUID } from "node:crypto"

import { ObjectId } from "mongodb"

import { trainCollection } from "../train/train.model.ts"
import { bookingsCollection, type Booking } from "./booking.model.ts"

export type CreateBookingInput = {
  userId: string
  trainId: ObjectId
  quantity: number
  passengerNames: string[]
}

export type CreateBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; reason: "TRAIN_NOT_FOUND" }
  | { ok: false; reason: "INSUFFICIENT_SEATS"; remaining: number }

// Booking submission is not a reservation: it writes one PENDING_PAYMENT
// document and never touches trains.confirmedCount or the payments collection
// (docs/database/TRANSACTION_STRATEGY.md §4).
const createPendingBooking = async (
  input: CreateBookingInput
): Promise<CreateBookingResult> => {
  const train = await trainCollection.findOne({ _id: input.trainId })
  if (!train) return { ok: false, reason: "TRAIN_NOT_FOUND" }

  // BINV-003: quantity may not exceed the remaining seats shown before payment.
  // This check is advisory (BINV-006); the authoritative check happens at
  // payment success.
  const remaining = Math.max(0, train.capacity - train.confirmedCount)
  if (input.quantity > remaining) {
    return { ok: false, reason: "INSUFFICIENT_SEATS", remaining }
  }

  const now = new Date()
  const booking: Booking = {
    _id: new ObjectId(),
    userId: input.userId,
    trainId: input.trainId,
    providerTransactionId: `txn_${randomUUID()}`,
    status: "PENDING_PAYMENT",
    quantity: input.quantity,
    tickets: input.passengerNames.map((passengerName) => ({ passengerName })),
    totalPaid: null,
    bookingReference: null,
    paymentSucceededAt: null,
    confirmedAt: null,
    refundNotice: null,
    createdAt: now,
    updatedAt: now,
  }

  await bookingsCollection.insertOne(booking)
  return { ok: true, booking }
}

const findBookingById = (bookingId: ObjectId) =>
  bookingsCollection.findOne({ _id: bookingId })

export default {
  createPendingBooking,
  findBookingById,
}

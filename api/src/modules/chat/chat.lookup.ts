import { ObjectId } from "mongodb"

import type { Booking } from "../booking/booking.model.ts"
import bookingService from "../booking/booking.service.ts"
import paymentService from "../payment/payment.service.ts"

// Read-only lookups the assistant may perform for the signed-in user. Identity
// always comes from the session; the model never supplies a user id.
export type LookupKind = "own-booking" | "latest-payment"

export type LookupResult = {
    kind: LookupKind
    found: boolean
    context: string
}

type SessionUser = {
    id: string
    role?: string | null
}

const BOOKING_TOPIC =
    /\b(booking|bookings|confirmation|reference|transaction|payment|ticket|pnr)\b/i
const PERSONAL = /\b(my|mine|me|i)\b/i
const POSSESSIVE = /\b(my|mine)\b/i
const PAYMENT_TOPIC = /\b(payment|transaction)\b/i
const LATEST = /\b(last|latest|recent|newest)\b/i

const isStaff = (role?: string | null) =>
    role === "OPERATOR" || role === "ADMIN"

// Deterministic intent routing keeps the lookup predictable: the model only
// writes the reply, it never decides whose records to read.
export function detectLookupKind(
    message: string,
    role?: string | null
): LookupKind | null {
    if (!BOOKING_TOPIC.test(message)) return null

    if (isStaff(role)) {
        // "Show me the latest payment" is a network-wide staff lookup, while
        // "my last payment" stays scoped to the staff member's own booking.
        if (
            PAYMENT_TOPIC.test(message) &&
            LATEST.test(message) &&
            !POSSESSIVE.test(message)
        ) {
            return "latest-payment"
        }

        return POSSESSIVE.test(message) || LATEST.test(message)
            ? "own-booking"
            : null
    }

    // Passengers only ever read their own bookings.
    return PERSONAL.test(message) || LATEST.test(message)
        ? "own-booking"
        : null
}

function formatAmount(amountMinor: number | { toString(): string }) {
    const minor = Number(String(amountMinor))
    return Number.isFinite(minor) ? `BDT ${(minor / 100).toFixed(2)}` : "unknown"
}

function formatDate(value: Date | string) {
    const date = value instanceof Date ? value : new Date(value)
    return Number.isNaN(date.getTime()) ? String(value) : date.toISOString()
}

function describeBooking(booking: Booking) {
    return [
        `bookingReference: ${booking.bookingReference ?? "not assigned yet"}`,
        `providerTransactionId: ${booking.providerTransactionId}`,
        `status: ${booking.status}`,
        `passengers: ${booking.tickets
            .map((ticket) => ticket.passengerName)
            .join(", ")}`,
        `tickets: ${booking.quantity}`,
        `totalPaid: ${booking.totalPaid ? formatAmount(booking.totalPaid.amountMinor) : "not paid"}`,
        `createdAt: ${formatDate(booking.createdAt)}`,
        booking.confirmedAt
            ? `confirmedAt: ${formatDate(booking.confirmedAt)}`
            : null,
    ]
        .filter(Boolean)
        .join("\n  ")
}

export async function runChatLookup(
    message: string,
    user: SessionUser
): Promise<LookupResult | null> {
    const kind = detectLookupKind(message, user.role)
    if (!kind) return null

    if (kind === "own-booking") {
        const { bookings } = await bookingService.listBookings({
            filters: { userId: user.id },
            page: 1,
            pageSize: 5,
            sort: { createdAt: -1 },
        })

        if (bookings.length === 0) {
            return {
                kind,
                found: false,
                context: "The signed-in user has no bookings.",
            }
        }

        const sections = bookings
            .map((booking, index) => `${index + 1}.\n  ${describeBooking(booking)}`)
            .join("\n\n")

        return {
            kind,
            found: true,
            context: `Bookings for this signed-in passenger (newest first):\n  ${sections}`,
        }
    }

    // Staff-only: guards again server-side even though routing already checked.
    if (!isStaff(user.role)) return null
    // No passenger names or user ids leave this function for staff lookups.

    const payment = await paymentService.findLatestSucceededPayment()

    if (!payment) {
        return {
            kind,
            found: false,
            context: "No successful payment transaction exists yet.",
        }
    }

    // Older seed rows store bookingId as a hex string instead of ObjectId.
    const rawBookingId = String(payment.bookingId)
    const bookingId = ObjectId.isValid(rawBookingId)
        ? payment.bookingId instanceof ObjectId
            ? payment.bookingId
            : new ObjectId(rawBookingId)
        : null
    const booking = bookingId
        ? await bookingService.findBookingById(bookingId)
        : null

    const context = [
        `providerTransactionId: ${payment.providerTransactionId}`,
        `amount: ${formatAmount(payment.amount.amountMinor)}`,
        `status: ${payment.status}`,
        `receivedAt: ${formatDate(payment.receivedAt as Date | string)}`,
        `bookingId: ${rawBookingId}`,
        booking?.bookingReference
            ? `bookingReference: ${booking.bookingReference}`
            : null,
        booking ? `bookingStatus: ${booking.status}` : null,
        booking
            ? `passengers: ${booking.tickets
                  .map((ticket) => ticket.passengerName)
                  .join(", ")}`
            : null,
    ]
        .filter(Boolean)
        .join("\n  ")

    return {
        kind,
        found: true,
        context: `Latest successful payment on the network:\n  ${context}`,
    }
}

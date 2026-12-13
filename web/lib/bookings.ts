export type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "PAID_UNCONFIRMED"

export type BookingSummary = {
  id: string
  userId: string
  trainId: string
  status: BookingStatus
  quantity: number
  tickets: { passengerName: string }[]
  totalPaid: { amountMinor: number; currency: "BDT" } | null
  bookingReference: string | null
  createdAt: string
  updatedAt: string
}

export type BookingPagination = {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  hasNext: boolean
}

export type BookingListResponse = {
  data: BookingSummary[]
  pagination: BookingPagination
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

export function isBookingSummary(value: unknown): value is BookingSummary {
  if (!isRecord(value)) return false
  const statuses = ["PENDING_PAYMENT", "CONFIRMED", "PAID_UNCONFIRMED"]

  return (
    typeof value.id === "string" &&
    typeof value.userId === "string" &&
    typeof value.trainId === "string" &&
    typeof value.status === "string" &&
    statuses.includes(value.status) &&
    typeof value.quantity === "number" &&
    Array.isArray(value.tickets) &&
    value.tickets.every(
      (ticket) => isRecord(ticket) && typeof ticket.passengerName === "string"
    ) &&
    (value.totalPaid === null ||
      (isRecord(value.totalPaid) &&
        typeof value.totalPaid.amountMinor === "number" &&
        value.totalPaid.currency === "BDT")) &&
    (typeof value.bookingReference === "string" ||
      value.bookingReference === null) &&
    typeof value.createdAt === "string" &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    typeof value.updatedAt === "string" &&
    Number.isFinite(Date.parse(value.updatedAt))
  )
}

export function isBookingListResponse(
  value: unknown
): value is BookingListResponse {
  if (!isRecord(value) || !Array.isArray(value.data) || !isRecord(value.pagination)) {
    return false
  }

  return (
    value.data.every(isBookingSummary) &&
    typeof value.pagination.page === "number" &&
    typeof value.pagination.pageSize === "number" &&
    typeof value.pagination.totalItems === "number" &&
    typeof value.pagination.totalPages === "number" &&
    typeof value.pagination.hasNext === "boolean"
  )
}

export function errorMessage(value: unknown) {
  if (!isRecord(value) || !isRecord(value.error)) return null
  return typeof value.error.message === "string" ? value.error.message : null
}

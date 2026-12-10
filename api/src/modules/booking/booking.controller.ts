import { ObjectId } from "mongodb"
import type { Request, Response } from "express"

import { getSessionUser, sendError } from "../../api/session.ts"
import {
  BOOKING_STATUSES,
  toBookingSummary,
  type BookingStatus,
} from "./booking.model.ts"
import bookingService from "./booking.service.ts"

const BOOKING_FIELDS = ["trainId", "quantity", "passengerNames"] as const
const TRAIN_ID_PATTERN = /^[a-fA-F0-9]{24}$/
const NAME_LIMIT = 120
const MAX_QUANTITY = 100
const DHAKA_UTC_OFFSET_MS = 6 * 60 * 60 * 1000
const DAY_IN_MS = 24 * 60 * 60 * 1000

// Server-owned booking fields. A client may never set ownership, lifecycle, or
// payment facts (AGENTS.md; BINV-001/BINV-012).
const SERVER_OWNED_FIELDS = [
  "userId",
  "status",
  "providerTransactionId",
  "bookingReference",
  "totalPaid",
  "paymentSucceededAt",
  "confirmedAt",
  "refundNotice",
  "capacity",
  "confirmedCount",
  "role",
] as const

type ParseFail = {
  ok: false
  status: number
  code: string
  message: string
}

type BookingInput = {
  trainId: ObjectId
  quantity: number
  passengerNames: string[]
}

type ParseResult = { ok: true; value: BookingInput } | ParseFail

type NamesResult = { ok: true; value: string[] } | ParseFail

const BOOKING_LIST_QUERY_FIELDS = new Set([
  "status",
  "trainId",
  "fromDate",
  "toDate",
  "userId",
  "page",
  "pageSize",
  "sort",
])
const BOOKING_SORTS = {
  "createdAt:desc": { createdAt: -1 },
  "createdAt:asc": { createdAt: 1 },
  "confirmedAt:desc": { confirmedAt: -1 },
} as const

function invalid(message: string): ParseFail {
  return { ok: false, status: 400, code: "VALIDATION_ERROR", message }
}

function readSingleQuery(value: unknown): string | undefined | null {
  if (value === undefined) return undefined
  if (typeof value !== "string") return null
  return value.trim() || undefined
}

function readPositiveInteger(
  value: unknown,
  fallback: number,
  maximum?: number
): number | null {
  const parsed = readSingleQuery(value)
  if (parsed === undefined) return fallback
  if (parsed === null || !/^\d+$/.test(parsed)) return null

  const integer = Number(parsed)
  if (
    !Number.isSafeInteger(integer) ||
    integer < 1 ||
    (maximum !== undefined && integer > maximum)
  ) {
    return null
  }

  return integer
}

function isBookingStatus(value: string): value is BookingStatus {
  return (BOOKING_STATUSES as readonly string[]).includes(value)
}

function isBookingSort(value: string): value is keyof typeof BOOKING_SORTS {
  return Object.hasOwn(BOOKING_SORTS, value)
}

function startOfDhakaDay(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const utcDate = new Date(0)
  utcDate.setUTCHours(0, 0, 0, 0)
  utcDate.setUTCFullYear(year, month - 1, day)

  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null
  }

  return new Date(utcDate.getTime() - DHAKA_UTC_OFFSET_MS)
}

function parsePassengerNames(
  value: unknown,
  quantity: number
): NamesResult {
  if (!Array.isArray(value) || value.length === 0) {
    return invalid("passengerNames must be a non-empty array.")
  }

  const names: string[] = []
  for (const entry of value) {
    if (typeof entry !== "string") {
      return invalid("Every passenger name must be a string.")
    }

    const name = entry.trim()
    if (!name) return invalid("Passenger names cannot be empty.")
    if (name.length > NAME_LIMIT) {
      return invalid(`Passenger names must be ${NAME_LIMIT} characters or fewer.`)
    }
    names.push(name)
  }

  if (names.length !== quantity) {
    return invalid("Passenger name count must equal ticket quantity.")
  }

  return { ok: true as const, value: names }
}

function parseBookingInput(body: unknown): ParseResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalid("A JSON object body is required.")
  }

  const record = body as Record<string, unknown>

  const serverOwned = SERVER_OWNED_FIELDS.filter((field) => field in record)
  if (serverOwned.length > 0) {
    return {
      ok: false,
      status: 403,
      code: "SERVER_OWNED_FIELD",
      message: `Server-owned field(s) cannot be set: ${serverOwned.join(", ")}.`,
    }
  }

  const unknownFields = Object.keys(record).filter(
    (field) => !(BOOKING_FIELDS as readonly string[]).includes(field)
  )
  if (unknownFields.length > 0) {
    return invalid(`Unexpected field(s): ${unknownFields.join(", ")}.`)
  }

  const { trainId, quantity } = record
  if (typeof trainId !== "string" || !TRAIN_ID_PATTERN.test(trainId)) {
    return invalid("trainId must be a 24-character hex id.")
  }

  if (
    typeof quantity !== "number" ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY
  ) {
    return invalid(`quantity must be an integer between 1 and ${MAX_QUANTITY}.`)
  }

  const names = parsePassengerNames(record.passengerNames, quantity)
  if (!names.ok) return names

  return {
    ok: true,
    value: {
      trainId: new ObjectId(trainId),
      quantity,
      passengerNames: names.value,
    },
  }
}

const createBooking = async (req: Request, res: Response) => {
  const user = await getSessionUser(req)

  if (!user) {
    return sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
  }

  // Only passengers may submit bookings; staff cannot create them manually
  // (BINV-018, docs/api/API_DESIGN.md §4.3).
  if ((user as { role?: string }).role !== "PASSENGER") {
    return sendError(
      res,
      403,
      "FORBIDDEN",
      "Only Passengers can create bookings."
    )
  }

  const parsed = parseBookingInput(req.body)
  if (!parsed.ok) {
    return sendError(res, parsed.status, parsed.code, parsed.message)
  }

  // TODO: SSLCommerz checkout and Idempotency-Key replay handling are not
  // implemented here yet. This endpoint only persists the unpaid request.
  const result = await bookingService.createPendingBooking({
    userId: user.id,
    ...parsed.value,
  })

  if (!result.ok) {
    if (result.reason === "TRAIN_NOT_FOUND") {
      return sendError(res, 404, "NOT_FOUND", "That train does not exist.")
    }

    return sendError(
      res,
      409,
      "AVAILABILITY_CONFLICT",
      `Only ${result.remaining} seats are available for this train.`
    )
  }

  res.status(201).send({ data: toBookingSummary(result.booking) })
}

const listBookings = async (req: Request, res: Response) => {
  const user = await getSessionUser(req)

  if (!user) {
    return sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
  }

  const role = (user as { role?: string }).role
  if (role !== "PASSENGER" && role !== "OPERATOR" && role !== "ADMIN") {
    return sendError(res, 403, "FORBIDDEN", "You cannot read bookings.")
  }

  const unknownFields = Object.keys(req.query).filter(
    (field) => !BOOKING_LIST_QUERY_FIELDS.has(field)
  )
  if (unknownFields.length > 0) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      `Unexpected query parameter(s): ${unknownFields.join(", ")}.`
    )
  }

  const statusValue = readSingleQuery(req.query.status)
  const trainIdValue = readSingleQuery(req.query.trainId)
  const fromDateValue = readSingleQuery(req.query.fromDate)
  const toDateValue = readSingleQuery(req.query.toDate)
  const userIdValue = readSingleQuery(req.query.userId)
  const page = readPositiveInteger(req.query.page, 1)
  const pageSize = readPositiveInteger(req.query.pageSize, 20, 100)
  const sortValueQuery = readSingleQuery(req.query.sort)
  const sortValue = sortValueQuery || "createdAt:desc"

  if (
    statusValue === null ||
    trainIdValue === null ||
    fromDateValue === null ||
    toDateValue === null ||
    userIdValue === null ||
    page === null ||
    pageSize === null ||
    sortValueQuery === null ||
    !isBookingSort(sortValue)
  ) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      "Booking filters, pagination, or sort are invalid."
    )
  }

  if (statusValue !== undefined && !isBookingStatus(statusValue)) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      "status must be a supported booking status."
    )
  }

  if (
    trainIdValue !== undefined &&
    !/^[a-fA-F0-9]{24}$/.test(trainIdValue)
  ) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      "trainId must be a 24-character hex id."
    )
  }

  if (role === "PASSENGER" && userIdValue !== undefined) {
    return sendError(
      res,
      403,
      "FORBIDDEN",
      "Passenger booking history is limited to your own account."
    )
  }

  if (userIdValue !== undefined && userIdValue.length > 128) {
    return sendError(res, 400, "VALIDATION_ERROR", "userId is invalid.")
  }

  const fromDate = fromDateValue
    ? startOfDhakaDay(fromDateValue)
    : undefined
  const toDate = toDateValue ? startOfDhakaDay(toDateValue) : undefined
  if (
    (fromDateValue !== undefined && !fromDate) ||
    (toDateValue !== undefined && !toDate) ||
    (fromDate && toDate && fromDate > toDate)
  ) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      "fromDate and toDate must be valid YYYY-MM-DD dates in chronological order."
    )
  }

  if ((page - 1) * pageSize > Number.MAX_SAFE_INTEGER) {
    return sendError(res, 400, "VALIDATION_ERROR", "page is too large.")
  }

  const filters = {
    userId: role === "PASSENGER" ? user.id : userIdValue,
    status: statusValue,
    trainId: trainIdValue ? new ObjectId(trainIdValue) : undefined,
    createdAt:
      fromDate || toDate
        ? {
            ...(fromDate ? { $gte: fromDate } : {}),
            ...(toDate ? { $lt: new Date(toDate.getTime() + DAY_IN_MS) } : {}),
          }
        : undefined,
  }
  const sort = BOOKING_SORTS[sortValue]

  const result = await bookingService.listBookings({
    filters,
    page,
    pageSize,
    sort,
  })
  const totalPages = Math.ceil(result.totalItems / pageSize)

  return res.send({
    data: result.bookings.map(toBookingSummary),
    pagination: {
      page,
      pageSize,
      totalItems: result.totalItems,
      totalPages,
      hasNext: page < totalPages,
    },
  })
}

const BOOKING_ID_PATTERN = /^[a-fA-F0-9]{24}$/

// Staff-only: every booking for one train, used by the train tickets view.
// Only the bookings collection is read (no aggregation yet).
const listBookingsByTrain = async (req: Request, res: Response) => {
  const user = await getSessionUser(req)

  if (!user) {
    return sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
  }

  const role = (user as { role?: string }).role
  if (role !== "OPERATOR" && role !== "ADMIN") {
    return sendError(res, 403, "FORBIDDEN", "You cannot read bookings.")
  }

  const trainId = req.params.trainId
  if (typeof trainId !== "string" || !TRAIN_ID_PATTERN.test(trainId)) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      "trainId must be a 24-character hex id."
    )
  }

  const bookings = await bookingService.listBookingsByTrain(
    new ObjectId(trainId)
  )

  res.send({ data: bookings.map(toBookingSummary) })
}

// Own-only for Passengers; Operators and Admins may read any booking
// (docs/api/API_DESIGN.md §4.3). A passenger asking for someone else's
// booking receives 404 so the record's existence is not exposed.
const getBooking = async (req: Request, res: Response) => {
  const user = await getSessionUser(req)

  if (!user) {
    return sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
  }

  const role = (user as { role?: string }).role
  if (role !== "PASSENGER" && role !== "OPERATOR" && role !== "ADMIN") {
    return sendError(res, 403, "FORBIDDEN", "You cannot read bookings.")
  }

  const bookingId = req.params.bookingId
  if (typeof bookingId !== "string" || !BOOKING_ID_PATTERN.test(bookingId)) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      "bookingId must be a 24-character hex id."
    )
  }

  const booking = await bookingService.findBookingById(new ObjectId(bookingId))

  if (!booking || (role === "PASSENGER" && booking.userId !== user.id)) {
    return sendError(res, 404, "NOT_FOUND", "That booking does not exist.")
  }

  res.send({ data: toBookingSummary(booking) })
}

export default {
  createBooking,
  listBookings,
  listBookingsByTrain,
  getBooking,
}

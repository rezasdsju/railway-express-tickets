import type { Request, Response } from "express"

import { getSessionUser, sendError } from "../../api/session.ts"
import trainService from "./train.service.ts"

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TEXT_LIMIT = 120
const TRAIN_FIELDS = [
  "name",
  "number",
  "origin",
  "destination",
  "departureTime",
  "arrivalTime",
  "fare",
] as const

type TrainInput = {
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: { amountMinor: number; currency: "BDT" }
}

type ParseResult =
  | { ok: true; value: TrainInput }
  | { ok: false; code: "VALIDATION_ERROR" | "CAPACITY_CHANGE_FORBIDDEN"; message: string }

function invalid(message: string): ParseResult {
  return { ok: false, code: "VALIDATION_ERROR", message }
}

function readText(record: Record<string, unknown>, field: string) {
  const value = record[field]
  if (typeof value !== "string" || !value.trim()) return null
  const trimmed = value.trim()
  if (trimmed.length > TEXT_LIMIT) return null
  return trimmed
}

function readTime(record: Record<string, unknown>, field: string) {
  const value = record[field]
  if (typeof value !== "string" || !TIME_PATTERN.test(value)) return null
  return value
}

function parseTrainInput(body: unknown): ParseResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalid("A JSON object body is required.")
  }

  const record = body as Record<string, unknown>

  // Capacity and confirmedCount are server-owned for every role (BINV-001).
  if ("capacity" in record || "confirmedCount" in record) {
    return {
      ok: false,
      code: "CAPACITY_CHANGE_FORBIDDEN",
      message: "Capacity and confirmed count are server-owned and cannot be set.",
    }
  }

  const unknownFields = Object.keys(record).filter(
    (field) => !(TRAIN_FIELDS as readonly string[]).includes(field)
  )
  if (unknownFields.length > 0) {
    return invalid(`Unexpected field(s): ${unknownFields.join(", ")}.`)
  }

  const name = readText(record, "name")
  const number = readText(record, "number")
  const origin = readText(record, "origin")
  const destination = readText(record, "destination")
  const departureTime = readTime(record, "departureTime")
  const arrivalTime = readTime(record, "arrivalTime")

  if (!name) return invalid("Train name is required.")
  if (!number) return invalid("Train number is required.")
  if (!origin) return invalid("Origin is required.")
  if (!destination) return invalid("Destination is required.")
  if (!departureTime) return invalid("Departure time must be HH:mm.")
  if (!arrivalTime) return invalid("Arrival time must be HH:mm.")
  if (origin.toLowerCase() === destination.toLowerCase()) {
    return invalid("Origin and destination must be different.")
  }

  const fare = record.fare
  if (!fare || typeof fare !== "object" || Array.isArray(fare)) {
    return invalid("Fare must be an object with amountMinor and currency.")
  }

  const fareRecord = fare as Record<string, unknown>
  const fareUnknown = Object.keys(fareRecord).filter(
    (field) => field !== "amountMinor" && field !== "currency"
  )
  if (fareUnknown.length > 0) {
    return invalid(`Unexpected fare field(s): ${fareUnknown.join(", ")}.`)
  }

  const amountMinor = fareRecord.amountMinor
  if (typeof amountMinor !== "number" || !Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
    return invalid("Fare amountMinor must be a positive integer in paisa.")
  }
  if (fareRecord.currency !== "BDT") {
    return invalid("Fare currency must be BDT.")
  }

  return {
    ok: true,
    value: {
      name,
      number,
      origin,
      destination,
      departureTime,
      arrivalTime,
      fare: { amountMinor, currency: "BDT" },
    },
  }
}

// Optional search filters. Missing values mean "no filter" so the staff list
// keeps returning every train.
function readQuery(value: unknown): string | undefined | null {
  if (value === undefined) return undefined
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  if (!trimmed) return undefined
  if (trimmed.length > TEXT_LIMIT) return null
  return trimmed
}

const getAllTrains = async (req: Request, res: Response) => {
  const origin = readQuery(req.query.origin)
  const destination = readQuery(req.query.destination)
  const departureDate = readQuery(req.query.departureDate)

  if (origin === null || destination === null || departureDate === null) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      "Search filters must be single text values."
    )
  }

  // Accepted as search input, but trains are schedule templates with no date
  // field yet (DAMB-001), so the date does not narrow the result set.
  if (departureDate && !DATE_PATTERN.test(departureDate)) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      "departureDate must be YYYY-MM-DD."
    )
  }

  const trains = await trainService.loadTrains({ origin, destination })
  res.send({ data: trains })
}

const createTrain = async (req: Request, res: Response) => {
  const user = await getSessionUser(req)

  if (!user) {
    return sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
  }

  const role = (user as { role?: string }).role
  if (role !== "OPERATOR" && role !== "ADMIN") {
    return sendError(
      res,
      403,
      "FORBIDDEN",
      "Only Operators and Admins can create trains."
    )
  }

  const parsed = parseTrainInput(req.body)
  if (!parsed.ok) {
    const status = parsed.code === "CAPACITY_CHANGE_FORBIDDEN" ? 403 : 400
    return sendError(res, status, parsed.code, parsed.message)
  }

  const train = await trainService.createTrain({
    ...parsed.value,
    createdBy: user.id,
  })

  res.status(201).send({ data: train })
}

export default {
  getAllTrains,
  createTrain,
}

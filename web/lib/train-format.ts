export function formatFare(amountMinor: number) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: "BDT",
    currencyDisplay: "code",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100)
}

function parseClock(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  if (!match) return null

  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null

  return hours * 60 + minutes
}

export function journeyDuration(departureTime: string, arrivalTime: string) {
  const departure = parseClock(departureTime)
  const arrival = parseClock(arrivalTime)

  if (departure === null || arrival === null) {
    return { label: null, overnight: false }
  }

  const overnight = arrival <= departure
  const minutes = overnight ? arrival + 24 * 60 - departure : arrival - departure
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  return {
    label:
      hours > 0
        ? `${hours}h ${rest.toString().padStart(2, "0")}m`
        : `${rest}m`,
    overnight,
  }
}

export function seatsRemaining(train: {
  capacity: number
  confirmedCount?: number
}) {
  return Math.max(0, train.capacity - (train.confirmedCount ?? 0))
}

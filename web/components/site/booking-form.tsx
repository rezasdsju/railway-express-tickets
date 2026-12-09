"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, Receipt, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"
import { formatFare } from "@/lib/train-format"
import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

const inputClass =
  "h-11 rounded-xl border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#F4F1E8] transition-colors placeholder:text-[#7E938B] hover:border-white/25 focus-visible:border-[#F2B441]/60 focus-visible:ring-[#F2B441]/20"

const labelClass =
  "font-mono text-[10px] font-medium tracking-[0.2em] text-[#8FA39B] uppercase"

type SavedBooking = {
  id: string
  status: string
}

type BookingResponse = {
  data?: {
    id?: unknown
    status?: unknown
  }
  error?: {
    message?: unknown
  }
}

export function BookingForm({
  trainId,
  fareAmountMinor,
  seatsAvailable,
}: {
  trainId: string
  fareAmountMinor: number
  seatsAvailable: number
}) {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const maxQuantity = Math.max(0, seatsAvailable)
  const [quantity, setQuantity] = React.useState(1)
  const [passengerNames, setPassengerNames] = React.useState<string[]>([""])
  const [firstNameEdited, setFirstNameEdited] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)
  const [saved, setSaved] = React.useState<SavedBooking | null>(null)
  const accountName = session?.user.name.trim()
  const currentPassengerNames = passengerNames.map((name, index) =>
    index === 0 && !firstNameEdited ? accountName || name : name
  )

  const totalMinor = fareAmountMinor * quantity

  function resetSaved() {
    setSaved(null)
    setError(null)
  }

  function handleQuantityChange(value: string) {
    const next = Number(value)
    if (!Number.isInteger(next) || next < 1 || next > maxQuantity) return

    setQuantity(next)
    setPassengerNames((current) =>
      Array.from({ length: next }, (_, index) => current[index] ?? "")
    )
    resetSaved()
  }

  function handleNameChange(index: number, value: string) {
    if (index === 0) setFirstNameEdited(true)
    setPassengerNames((current) =>
      current.map((name, position) => (position === index ? value : name))
    )
    resetSaved()
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    if (quantity < 1 || quantity > maxQuantity) {
      setError(
        maxQuantity > 0
          ? `Choose between 1 and ${maxQuantity} tickets.`
          : "No seats are currently available for this train."
      )
      return
    }

    const cleaned = currentPassengerNames.map((name) => name.trim())
    if (cleaned.length !== quantity || cleaned.some((name) => name.length === 0)) {
      setError("Enter a name for every ticket.")
      return
    }

    setError(null)
    setPending(true)

    try {
      const response = await fetch("/api/v1/bookings", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          trainId,
          quantity,
          passengerNames: cleaned,
        }),
      })
      const body = (await response.json().catch(() => null)) as
        | BookingResponse
        | null

      if (!response.ok) {
        if (response.status === 401) {
          const next = `${window.location.pathname}${window.location.search}`
          router.push(`/sign-in?next=${encodeURIComponent(next)}`)
          return
        }

        setError(
          typeof body?.error?.message === "string"
            ? body.error.message
            : "Could not save the booking. Try again."
        )
        return
      }

      const id = body?.data?.id
      if (typeof id !== "string" || !id) {
        setError(
          "The booking was saved, but the response did not include a booking id."
        )
        return
      }

      setSaved({
        id,
        status:
          typeof body?.data?.status === "string"
            ? body.data.status
            : "PENDING_PAYMENT",
      })
    } catch {
      setError(
        "Could not reach the booking service. Check your connection and try again."
      )
    } finally {
      setPending(false)
    }
  }

  if (maxQuantity < 1) {
    return (
      <section
        aria-label="Passenger details"
        className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
      >
        <h2 className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
          <Users aria-hidden="true" className="size-3.5" />
          Passenger details
        </h2>
        <p role="alert" className="mt-4 text-sm text-[#F3B4AA]">
          No seats are currently available for this train.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[#7E938B]">
          Availability is advisory until payment succeeds.
        </p>
      </section>
    )
  }

  if (saved) {
    return (
      <section
        aria-label="Passenger details"
        className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03]"
      >
        <div className="border-b border-white/10 px-5 py-4 sm:px-6">
          <h2 className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
            <Users aria-hidden="true" className="size-3.5" />
            Passenger details
          </h2>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#7FD1B9]/30 bg-[#7FD1B9]/10 text-[#A7E3D3]">
              <CheckCircle2 aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <h3 className="text-lg font-medium text-[#F4F1E8]">
                Booking saved
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#8FA39B]">
                No seats are reserved yet. They are confirmed only after payment
                succeeds.
              </p>
            </div>
          </div>

          <dl className="mt-5 grid gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <div>
              <dt className={labelClass}>Booking id</dt>
              <dd className="mt-1 font-mono text-sm break-all text-[#F4F1E8]">
                {saved.id}
              </dd>
            </div>
            <div>
              <dt className={labelClass}>Status</dt>
              <dd className="mt-1 font-mono text-sm text-[#A7E3D3]">
                {saved.status === "PENDING_PAYMENT"
                  ? "Pending payment"
                  : saved.status}
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs leading-relaxed text-[#7E938B]">
            Payment is not available yet. Keep this booking id for reference.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section
      aria-label="Passenger details"
      className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03]"
    >
      <div className="border-b border-white/10 px-5 py-4 sm:px-6">
        <h2 className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
          <Users aria-hidden="true" className="size-3.5" />
          Passenger details
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#8FA39B]">
          You are the first passenger. Change your name if needed, then add one
          name for each other ticket.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        aria-busy={pending}
        className="flex flex-col gap-7 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="quantity" className={labelClass}>
            Tickets
          </Label>
          <select
            id="quantity"
            name="quantity"
            value={quantity}
            disabled={pending}
            onChange={(event) => handleQuantityChange(event.target.value)}
            aria-describedby="quantity-hint"
            className={cn(inputClass, "w-full appearance-none pr-10 sm:max-w-40")}
          >
            {Array.from({ length: maxQuantity }, (_, index) => index + 1).map(
              (value) => (
                <option key={value} value={value} className="bg-[#0D1A17]">
                  {value} {value === 1 ? "ticket" : "tickets"}
                </option>
              )
            )}
          </select>
          <p id="quantity-hint" className="text-xs leading-relaxed text-[#7E938B]">
            Up to {maxQuantity} {maxQuantity === 1 ? "seat" : "seats"} available
            right now. Availability is advisory until payment succeeds.
          </p>
        </div>

        <fieldset className="flex flex-col gap-4" disabled={pending}>
          <legend className={labelClass}>Passenger names</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {currentPassengerNames.map((name, index) => {
              const id = `passenger-${index + 1}`
              return (
                <div key={id} className="flex flex-col gap-2">
                  <Label htmlFor={id} className="text-xs text-[#C7D4CF]">
                    {index === 0 ? "Passenger 1 (you)" : `Passenger ${index + 1}`}
                  </Label>
                  <Input
                    id={id}
                    name={id}
                    value={name}
                    onChange={(event) => handleNameChange(index, event.target.value)}
                    required
                    maxLength={120}
                    autoComplete="name"
                    placeholder="Full name as on ticket"
                    className={inputClass}
                  />
                </div>
              )
            })}
          </div>
        </fieldset>

        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#8FA39B] uppercase">
            <Receipt aria-hidden="true" className="size-3.5 text-[#F2B441]" />
            Fare summary
          </p>
          <dl className="mt-3 flex flex-col gap-2 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[#8FA39B]">Fare per ticket</dt>
              <dd className="font-mono text-[#C7D4CF]">
                {formatFare(fareAmountMinor)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[#8FA39B]">
                {quantity} {quantity === 1 ? "ticket" : "tickets"}
              </dt>
              <dd className="font-mono text-[#C7D4CF]">× {quantity}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-2">
              <dt className="font-medium text-[#F4F1E8]">Total</dt>
              <dd className="font-mono text-base text-[#F7D28B]">
                {formatFare(totalMinor)}
              </dd>
            </div>
          </dl>
        </div>

        {error ? (
          <p role="alert" className="text-sm text-[#F3B4AA]">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
          <Button
            type="submit"
            disabled={pending}
            className={cn(
              "h-11 rounded-xl border border-[#F2B441] bg-[#F2B441] px-5 text-sm font-semibold text-[#08110F] hover:bg-[#F7C567] focus-visible:ring-[#F2B441] focus-visible:ring-offset-[#08110F] disabled:cursor-not-allowed disabled:bg-[#F2B441]/40 disabled:text-[#08110F]/60",
              focusRing
            )}
          >
            {pending ? "Saving booking…" : "Save booking"}
          </Button>
          <p className="text-xs leading-relaxed text-[#7E938B]">
            Seats are not held. Payment is not available yet.
          </p>
        </div>
      </form>
    </section>
  )
}

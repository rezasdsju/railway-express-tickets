"use client"

import * as React from "react"
import { CreditCard } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

type InitResponse = {
  success?: unknown
  url?: unknown
}

export function PayNowButton({ bookingId }: { bookingId: string }) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handlePay() {
    if (pending) return

    setPending(true)
    setError(null)

    try {
      const response = await fetch("/api/v1/payments/init", {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({ bookingId }),
      })
      const body = (await response.json().catch(() => null)) as
        | InitResponse
        | null
      const url = body?.url

      if (
        !response.ok ||
        body?.success !== true ||
        typeof url !== "string" ||
        !url
      ) {
        setError("Could not start payment. Try again.")
        return
      }

      window.location.assign(url)
    } catch {
      setError(
        "Could not reach the payment service. Check your connection and try again."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        type="button"
        onClick={handlePay}
        disabled={pending}
        className={cn(
          "h-11 w-full rounded-xl border border-[#F2B441] bg-[#F2B441] px-5 text-sm font-semibold text-[#08110F] hover:bg-[#F7C567] disabled:cursor-not-allowed disabled:bg-[#F2B441]/40 disabled:text-[#08110F]/60",
          focusRing
        )}
      >
        <CreditCard aria-hidden="true" className="size-4" />
        {pending ? "Starting payment…" : "Pay now"}
      </Button>
      <p aria-live="polite" className="text-xs leading-relaxed text-[#7E938B]">
        {error ??
          "You will complete payment through SSLCommerz. Seats are confirmed only after payment succeeds."}
      </p>
    </div>
  )
}

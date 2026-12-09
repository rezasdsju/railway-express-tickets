"use client"

import * as React from "react"
import { CreditCard } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

export function PayNowButton() {
  const [notice, setNotice] = React.useState<string | null>(null)

  return (
    <div className="flex flex-col gap-3">
      <Button
        type="button"
        onClick={() =>
          setNotice(
            "Online payment is not connected yet. Your booking is saved and waiting for payment."
          )
        }
        className={cn(
          "h-11 w-full rounded-xl border border-[#F2B441] bg-[#F2B441] px-5 text-sm font-semibold text-[#08110F] hover:bg-[#F7C567] disabled:cursor-not-allowed disabled:bg-[#F2B441]/40 disabled:text-[#08110F]/60",
          focusRing
        )}
      >
        <CreditCard aria-hidden="true" className="size-4" />
        Pay now
      </Button>
      <p aria-live="polite" className="text-xs leading-relaxed text-[#7E938B]">
        {notice ??
          "You will complete payment through SSLCommerz. Seats are confirmed only after payment succeeds."}
      </p>
    </div>
  )
}

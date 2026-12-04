"use client"

import * as React from "react"
import { BadgeDollarSign, Clock, MapPin, Route, TrainFront } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

const inputClass =
  "h-11 rounded-xl border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#F4F1E8] transition-colors placeholder:text-[#7E938B] hover:border-white/25 focus-visible:border-[#F2B441]/60 focus-visible:ring-[#F2B441]/20"

const labelClass =
  "font-mono text-[10px] font-medium tracking-[0.2em] text-[#8FA39B] uppercase"

function Field({
  id,
  label,
  hint,
  children,
  className,
}: {
  id: string
  label: string
  hint?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id} className={labelClass}>
        {label}
      </Label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-[#7E938B]">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

function SectionHeading({
  icon: Icon,
  children,
}: {
  icon: typeof TrainFront
  children: React.ReactNode
}) {
  return (
    <legend className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
      <Icon aria-hidden="true" className="size-3.5" />
      {children}
    </legend>
  )
}

type Draft = {
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: string
}

export function TrainForm() {
  const formRef = React.useRef<HTMLFormElement>(null)
  const [draft, setDraft] = React.useState<Draft | null>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const data = new FormData(event.currentTarget)
    const value = (key: string) => String(data.get(key) ?? "").trim()

    setDraft({
      name: value("name"),
      number: value("number"),
      origin: value("origin"),
      destination: value("destination"),
      departureTime: value("departureTime"),
      arrivalTime: value("arrivalTime"),
      fare: value("fare"),
    })
  }

  function handleReset() {
    formRef.current?.reset()
    setDraft(null)
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03]">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-sm font-medium text-[#F4F1E8]">New train</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#8FA39B]">
            Route, schedule, and fare. Capacity is fixed at 100.
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-[#8FA39B] uppercase">
          Draft
        </span>
      </div>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="flex flex-col gap-8 p-5 sm:p-6"
      >
        <fieldset className="flex flex-col gap-4">
          <SectionHeading icon={TrainFront}>Train</SectionHeading>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="name"
              label="Train name"
              hint="Shown in search results and booking history."
            >
              <Input
                id="name"
                name="name"
                required
                autoComplete="off"
                placeholder="Dhaka Express"
                className={inputClass}
              />
            </Field>

            <Field id="number" label="Train number">
              <Input
                id="number"
                name="number"
                required
                autoComplete="off"
                placeholder="EX-101"
                className={inputClass}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4 border-t border-white/10 pt-7">
          <SectionHeading icon={MapPin}>Route</SectionHeading>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="origin" label="Origin">
              <Input
                id="origin"
                name="origin"
                required
                autoComplete="off"
                placeholder="Dhaka"
                className={inputClass}
              />
            </Field>

            <Field id="destination" label="Destination">
              <Input
                id="destination"
                name="destination"
                required
                autoComplete="off"
                placeholder="Chattogram"
                className={inputClass}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4 border-t border-white/10 pt-7">
          <SectionHeading icon={Clock}>Schedule</SectionHeading>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="departureTime" label="Departure time">
              <Input
                id="departureTime"
                name="departureTime"
                type="time"
                required
                className={cn(inputClass, "[color-scheme:dark]")}
              />
            </Field>

            <Field
              id="arrivalTime"
              label="Arrival time"
              hint="All times are Bangladesh time (Asia/Dhaka)."
            >
              <Input
                id="arrivalTime"
                name="arrivalTime"
                type="time"
                required
                aria-describedby="arrivalTime-hint"
                className={cn(inputClass, "[color-scheme:dark]")}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4 border-t border-white/10 pt-7">
          <SectionHeading icon={BadgeDollarSign}>Fare and capacity</SectionHeading>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="fare"
              label="Fare (BDT)"
              hint="Charged per ticket in Bangladeshi taka."
            >
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-xs text-[#7E938B]"
                >
                  BDT
                </span>
                <Input
                  id="fare"
                  name="fare"
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="850.00"
                  aria-describedby="fare-hint"
                  className={cn(inputClass, "pl-14")}
                />
              </div>
            </Field>

            <div className="flex flex-col gap-2">
              <span className={labelClass}>Capacity</span>
              <div
                aria-describedby="capacity-hint"
                className="flex h-11 items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3.5 text-sm text-[#C7D4CF]"
              >
                <span>100 seats</span>
                <span className="font-mono text-[9px] tracking-[0.18em] text-[#7E938B] uppercase">
                  Fixed
                </span>
              </div>
              <p id="capacity-hint" className="text-xs leading-relaxed text-[#7E938B]">
                Capacity is server-owned and cannot be changed by any role.
              </p>
            </div>
          </div>
        </fieldset>

        {draft ? (
          <div
            role="status"
            className="rounded-xl border border-[#F2B441]/25 bg-[#F2B441]/10 px-4 py-3 text-sm leading-relaxed text-[#F7D28B]"
          >
            <p className="font-medium">
              Draft captured: {draft.name || "Untitled train"}
              {draft.number ? ` (${draft.number})` : ""}
            </p>
            <p className="mt-1 text-[#C7B58A]">
              {draft.origin || "—"} → {draft.destination || "—"} ·{" "}
              {draft.departureTime || "—"}–{draft.arrivalTime || "—"} · BDT{" "}
              {Number(draft.fare || 0).toFixed(2)}
            </p>
            <p className="mt-1 text-xs text-[#C7B58A]/80">
              Not saved yet — saving trains to the database comes later.
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
          <Button
            type="submit"
            className={cn(
              "h-11 rounded-xl border border-[#F2B441] bg-[#F2B441] px-5 text-sm font-semibold text-[#08110F] hover:bg-[#F7C567] focus-visible:ring-[#F2B441] focus-visible:ring-offset-[#08110F]",
              focusRing
            )}
          >
            <Route aria-hidden="true" className="size-4" />
            Capture train
          </Button>

          <Button
            type="button"
            onClick={handleReset}
            className={cn(
              "h-11 rounded-xl border border-white/15 bg-transparent px-5 text-sm text-[#C7D4CF] hover:border-white/25 hover:bg-white/5 hover:text-[#F4F1E8] focus-visible:ring-[#F2B441] focus-visible:ring-offset-[#08110F]",
              focusRing
            )}
          >
            Clear form
          </Button>

          <p className="text-xs leading-relaxed text-[#7E938B]">
            Nothing is submitted yet.
          </p>
        </div>
      </form>
    </div>
  )
}

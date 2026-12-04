import Form from "next/form"
import { ArrowRight, CalendarDays, MapPin } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const fieldClass =
  "group flex min-w-0 flex-col gap-1 rounded-2xl px-4 py-3 transition-colors hover:bg-[#08110F]/[0.04] focus-within:bg-[#08110F]/[0.05] focus-within:ring-2 focus-within:ring-[#08110F]/15"

const labelClass =
  "flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.2em] text-[#08110F]/55 uppercase"

const inputClass =
  "w-full bg-transparent text-[17px] font-medium tracking-[-0.01em] text-[#08110F] placeholder:text-[#08110F]/35 focus:outline-none"

function Field({
  id,
  name,
  label,
  icon,
  placeholder,
  type = "text",
  defaultValue,
  required = true,
}: {
  id: string
  name: string
  label: string
  icon: React.ReactNode
  placeholder?: string
  type?: "text" | "date"
  defaultValue?: string
  required?: boolean
}) {
  return (
    <label htmlFor={id} className={fieldClass}>
      <span className={labelClass}>
        <span aria-hidden="true" className="text-[#08110F]/40">
          {icon}
        </span>
        {label}
      </span>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete="off"
        placeholder={placeholder}
        defaultValue={defaultValue}
        className={cn(inputClass, type === "date" && "[color-scheme:light]")}
      />
    </label>
  )
}

export type TrainSearchValues = {
  from?: string
  to?: string
  date?: string
}

export function TrainSearchForm({
  defaultValues,
  className,
}: {
  defaultValues?: TrainSearchValues
  className?: string
}) {
  return (
    <Form
      action="/search"
      aria-label="Find a train"
      className={cn(
        "relative grid gap-0 overflow-hidden rounded-[1.75rem] bg-[#F4F1E8] text-[#08110F] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] lg:grid-cols-[minmax(0,1fr)_auto]",
        className
      )}
    >
      <div className="grid gap-1 p-2.5 sm:grid-cols-3">
        <Field
          id="from"
          name="from"
          label="From (optional)"
          icon={<MapPin className="size-3" />}
          placeholder="e.g. Dhaka"
          defaultValue={defaultValues?.from}
          required={false}
        />
        <Field
          id="to"
          name="to"
          label="To (optional)"
          icon={<MapPin className="size-3" />}
          placeholder="e.g. Chattogram"
          defaultValue={defaultValues?.to}
          required={false}
        />
        <Field
          id="date"
          name="date"
          type="date"
          label="Travel date"
          icon={<CalendarDays className="size-3" />}
          defaultValue={defaultValues?.date}
        />
      </div>

      <div className="relative flex flex-col justify-center gap-2 border-t border-dashed border-[#08110F]/30 px-4 py-4 lg:border-t-0 lg:border-l lg:px-6">
        <Button
          type="submit"
          size="lg"
          className="h-12 w-full gap-2 rounded-xl bg-[#08110F] px-6 text-[15px] font-semibold text-[#F4F1E8] hover:bg-[#17352C] focus-visible:ring-[#08110F] focus-visible:ring-offset-[#F4F1E8] lg:w-auto"
        >
          Find trains
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover/button:translate-x-0.5"
          />
        </Button>
        <p className="text-center font-mono text-[10px] tracking-[0.14em] text-[#08110F]/45 uppercase lg:text-right">
          Seats are confirmed at payment
        </p>
      </div>
    </Form>
  )
}

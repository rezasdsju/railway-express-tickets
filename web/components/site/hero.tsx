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
}: {
  id: string
  name: string
  label: string
  icon: React.ReactNode
  placeholder?: string
  type?: "text" | "date"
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
        required
        autoComplete="off"
        placeholder={placeholder}
        className={cn(inputClass, type === "date" && "[color-scheme:light]")}
      />
    </label>
  )
}

export function Hero() {
  return (
    <section id="search" className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[#08110F]" />
        <div className="absolute inset-0 bg-[radial-gradient(130%_90%_at_78%_-10%,#173A30_0%,#08110F_58%)]" />
        <div className="absolute -top-24 right-[-8rem] size-[30rem] rounded-full bg-[#F2B441]/10 blur-[130px]" />
        <div
          className="absolute inset-x-0 bottom-0 h-48 opacity-70 [mask-image:linear-gradient(to_top,black,transparent)]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(244,241,232,0.10) 0 1px, transparent 1px 34px)",
          }}
        />
        <div className="absolute inset-x-0 bottom-12 h-px bg-[#F4F1E8]/10" />
        <div className="absolute inset-x-0 bottom-28 h-px bg-[#F4F1E8]/5" />
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:pt-24 lg:pb-24">
        <p className="inline-flex items-center gap-2.5 rounded-full border border-[#F2B441]/30 bg-[#F2B441]/10 px-3 py-1 font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-[#F2B441]"
          />
          Bangladesh rail · Fares in BDT
        </p>

        <h1 className="mt-6 max-w-3xl text-balance text-[clamp(2rem,8vw,4.75rem)] leading-[0.98] font-medium tracking-[-0.035em] text-[#F4F1E8]">
          The railway,
          <br />
          <span className="text-[#F2B441]">without the queue.</span>
        </h1>

        <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-[#B9C8C2] sm:text-lg">
          Search by departure station, destination, and travel date to find
          trains and fares. No account needed to look.
        </p>

        <Form
          action="/search"
          aria-label="Find a train"
          className="relative mt-10 grid gap-0 overflow-hidden rounded-[1.75rem] bg-[#F4F1E8] text-[#08110F] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] lg:mt-12 lg:grid-cols-[minmax(0,1fr)_auto]"
        >
          <div className="grid gap-1 p-2.5 sm:grid-cols-3">
            <Field
              id="from"
              name="from"
              label="From"
              icon={<MapPin className="size-3" />}
              placeholder="e.g. Dhaka"
            />
            <Field
              id="to"
              name="to"
              label="To"
              icon={<MapPin className="size-3" />}
              placeholder="e.g. Chattogram"
            />
            <Field
              id="date"
              name="date"
              type="date"
              label="Travel date"
              icon={<CalendarDays className="size-3" />}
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

        <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] tracking-[0.16em] text-[#7E938B] uppercase">
          <li>Bangladesh time</li>
          <li aria-hidden="true" className="text-[#7E938B]/40">
            /
          </li>
          <li>Availability is advisory</li>
          <li aria-hidden="true" className="text-[#7E938B]/40">
            /
          </li>
          <li>One name per ticket</li>
        </ul>
      </div>
    </section>
  )
}

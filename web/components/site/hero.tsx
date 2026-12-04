import { TrainSearchForm } from "@/components/site/train-search-form"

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

        <TrainSearchForm className="mt-10 lg:mt-12" />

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

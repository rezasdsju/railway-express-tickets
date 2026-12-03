export const authLabelClass =
  "font-mono text-[10px] font-medium tracking-[0.2em] text-[#08110F]/55 uppercase"

export const authInputClass =
  "h-12 w-full rounded-xl border border-[#08110F]/15 bg-white/50 pr-3.5 pl-11 text-[15px] text-[#08110F] transition-colors placeholder:text-[#08110F]/35 hover:border-[#08110F]/25 focus:border-[#08110F]/45 focus:bg-white focus:ring-2 focus:ring-[#08110F]/10 focus:outline-none"

export const authFocusRing =
  "focus-visible:ring-2 focus-visible:ring-[#08110F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F1E8] focus-visible:outline-none"

export function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={authLabelClass}>
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-[#08110F]/50">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

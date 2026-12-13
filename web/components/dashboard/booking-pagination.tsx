"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ChevronLeft, ChevronRight } from "lucide-react"

import type { BookingPagination as Pagination } from "@/lib/bookings"
import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

const pageLinkClass =
  "inline-flex size-9 items-center justify-center rounded-lg border text-sm font-medium transition-colors"

// Compact window: first, last, and the pages around the current one, with
// gaps expressed as an ellipsis marker.
function visiblePages(current: number, total: number): (number | "gap")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages = [...new Set([1, total, current - 1, current, current + 1])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b)

  const result: (number | "gap")[] = []
  for (const page of pages) {
    const previous = result[result.length - 1]
    if (typeof previous === "number" && page - previous > 1) {
      result.push("gap")
    }
    result.push(page)
  }

  return result
}

// Page links carry the current query string, so filters survive navigation.
// The server page reads ?page=&pageSize= and reloads the rows.
export function BookingPagination({ pagination }: { pagination: Pagination }) {
  const searchParams = useSearchParams()
  const { page, pageSize, totalItems, totalPages } = pagination

  if (totalPages <= 1) return null

  const hrefFor = (target: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("page", String(target))
    return `?${params.toString()}`
  }

  const firstRow = (page - 1) * pageSize + 1
  const lastRow = Math.min(page * pageSize, totalItems)

  return (
    <nav
      aria-label="Booking pages"
      className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4"
    >
      <p className="text-sm text-[#8FA39B]">
        Showing {firstRow}–{lastRow} of {totalItems}
      </p>

      <div className="flex items-center gap-1.5">
        {page > 1 ? (
          <Link
            href={hrefFor(page - 1)}
            aria-label="Previous page"
            rel="prev"
            className={cn(
              pageLinkClass,
              "border-white/15 text-[#F4F1E8] hover:border-[#F2B441]/40 hover:bg-white/[0.04]",
              focusRing
            )}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              pageLinkClass,
              "cursor-not-allowed border-white/10 text-[#8FA39B]/40"
            )}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            <span className="sr-only">Previous page</span>
          </span>
        )}

        {visiblePages(page, totalPages).map((entry, index) =>
          entry === "gap" ? (
            <span
              key={`gap-${index}`}
              aria-hidden="true"
              className="px-1 text-sm text-[#8FA39B]"
            >
              …
            </span>
          ) : entry === page ? (
            <span
              key={entry}
              aria-current="page"
              className={cn(
                pageLinkClass,
                "border-[#F2B441]/40 bg-[#F2B441]/10 text-[#F2B441]"
              )}
            >
              {entry}
            </span>
          ) : (
            <Link
              key={entry}
              href={hrefFor(entry)}
              aria-label={`Page ${entry}`}
              className={cn(
                pageLinkClass,
                "border-white/15 text-[#C7D4CF] hover:border-[#F2B441]/40 hover:bg-white/[0.04] hover:text-[#F4F1E8]",
                focusRing
              )}
            >
              {entry}
            </Link>
          )
        )}

        {page < totalPages ? (
          <Link
            href={hrefFor(page + 1)}
            aria-label="Next page"
            rel="next"
            className={cn(
              pageLinkClass,
              "border-white/15 text-[#F4F1E8] hover:border-[#F2B441]/40 hover:bg-white/[0.04]",
              focusRing
            )}
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              pageLinkClass,
              "cursor-not-allowed border-white/10 text-[#8FA39B]/40"
            )}
          >
            <ChevronRight aria-hidden="true" className="size-4" />
            <span className="sr-only">Next page</span>
          </span>
        )}
      </div>
    </nav>
  )
}

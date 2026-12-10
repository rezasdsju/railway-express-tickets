import type { Metadata } from "next"

import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { Navbar } from "@/components/site/navbar"

export const metadata: Metadata = {
  title: "Dashboard — Railway Express",
  description: "Review passenger bookings or manage railway operations.",
}

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="min-h-svh bg-[#08110F] text-[#F4F1E8]">
      <a
        href="#dashboard-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#F2B441] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#08110F]"
      >
        Skip to dashboard content
      </a>
      <Navbar />

      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:py-10">
        <DashboardSidebar />
        <main id="dashboard-content" className="min-w-0 outline-none">
          {children}
        </main>
      </div>
    </div>
  )
}

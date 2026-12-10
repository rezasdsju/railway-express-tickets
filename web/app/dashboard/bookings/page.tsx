import type { Metadata } from "next"

import { DashboardBookingsContent } from "@/components/dashboard/bookings-content"

export const metadata: Metadata = {
  title: "Bookings — Railway Express",
  description: "Review your confirmed journeys or staff booking records.",
}

export default function DashboardBookingsPage() {
  return <DashboardBookingsContent />
}

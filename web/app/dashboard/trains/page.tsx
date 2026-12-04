import type { Metadata } from "next"

import { TrainList } from "@/components/dashboard/train-list"

export const metadata: Metadata = {
  title: "Trains — Railway Express",
  description: "Review train schedules and fares.",
}

export default function DashboardTrainsPage() {
  return (
    <div className="flex flex-col gap-8">
      <TrainList />
    </div>
  )
}

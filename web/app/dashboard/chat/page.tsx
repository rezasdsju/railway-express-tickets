import type { Metadata } from "next"

import { ChatPanel } from "@/components/dashboard/chat-panel"

export const metadata: Metadata = {
  title: "Chat — Railway Express",
  description: "Ask about trains, bookings, payments, and policies.",
}

export default function DashboardChatPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="border-b border-white/10 pb-6">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
          Assistant
        </p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance sm:text-4xl">
          Chat
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8FA39B]">
          Ask questions about trains, your bookings, payments, and railway
          policies in plain language.
        </p>
      </header>

      <ChatPanel />
    </div>
  )
}

import type { Metadata } from "next"

import { UserRoleManager } from "@/components/dashboard/user-role-manager"

export const metadata: Metadata = {
  title: "Users & roles — Railway Express",
  description: "Review registered accounts and change role access.",
}

export default function DashboardUsersPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="border-b border-white/10 pb-8">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#F2B441] uppercase">
          Administration
        </p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance sm:text-4xl">
          Users &amp; roles
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8FA39B]">
          Every account starts as a passenger. Move people between Passenger,
          Operator, and Admin as your team needs.
        </p>
      </header>

      <p className="rounded-xl border border-[#F2B441]/20 bg-[#F2B441]/5 px-4 py-3 text-xs leading-relaxed text-[#C7B58A]">
        Temporary access: role checks are not enforced yet, so any signed-in
        account can change roles. This becomes Admin-only before release.
      </p>

      <UserRoleManager />
    </div>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

const ROLES = ["PASSENGER", "OPERATOR", "ADMIN"] as const
type UserRole = (typeof ROLES)[number]

type UserSummary = {
  id: string
  name: string
  email: string
  role: UserRole
  image: string | null
  createdAt: string | null
}

const roleTone: Record<UserRole, string> = {
  PASSENGER: "border-[#9DB3AB]/25 bg-[#9DB3AB]/10 text-[#C7D4CF]",
  OPERATOR: "border-[#7FD1B9]/25 bg-[#7FD1B9]/10 text-[#A7E3D3]",
  ADMIN: "border-[#F2B441]/30 bg-[#F2B441]/10 text-[#F7D28B]",
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Asia/Dhaka",
})

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function formatDate(value: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date)
}

function Avatar({ user }: { user: UserSummary }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-white/10 bg-[#173A30] font-mono text-[10px] tracking-[0.08em] text-[#C7D4CF]">
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- avatar URLs come from the auth provider
        <img
          src={user.image}
          alt=""
          className="size-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        initials(user.name) || "?"
      )}
    </span>
  )
}

export function UserRoleManager() {
  const { data: session } = authClient.useSession()
  const [users, setUsers] = React.useState<UserSummary[] | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [drafts, setDrafts] = React.useState<Record<string, UserRole>>({})
  const [savingId, setSavingId] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<
    { tone: "ok" | "error"; text: string } | null
  >(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const currentUserId = (session?.user as { id?: string } | undefined)?.id

  React.useEffect(() => {
    let cancelled = false

    async function load() {
      setLoadError(null)
      try {
        const response = await fetch("/api/v1/admin/users", {
          headers: { accept: "application/json" },
        })
        const body = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            body?.error?.message ?? "Could not load accounts. Try again."
          )
        }

        if (!cancelled) setUsers(body.data as UserSummary[])
      } catch (error) {
        if (!cancelled) {
          setUsers(null)
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load accounts. Try again."
          )
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  function setDraft(userId: string, role: UserRole) {
    setDrafts((current) => ({ ...current, [userId]: role }))
    setNotice(null)
  }

  async function saveRole(user: UserSummary) {
    const role = drafts[user.id]
    if (!role || role === user.role || savingId) return

    setSavingId(user.id)
    setNotice(null)

    try {
      const response = await fetch(`/api/v1/admin/users/${user.id}/role`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role }),
      })
      const body = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          body?.error?.message ?? "Could not update that role. Try again."
        )
      }

      const updated = body.data as UserSummary
      setUsers((current) =>
        current
          ? current.map((item) => (item.id === updated.id ? updated : item))
          : current
      )
      setDrafts((current) => {
        const next = { ...current }
        delete next[user.id]
        return next
      })
      setNotice({
        tone: "ok",
        text: `${updated.name} is now ${updated.role.toLowerCase()}.`,
      })
    } catch (error) {
      setNotice({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "Could not update that role. Try again.",
      })
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div>
          <h2 className="text-sm font-medium text-[#F4F1E8]">Accounts</h2>
          <p className="mt-1 font-mono text-[9px] tracking-[0.18em] text-[#7E938B] uppercase">
            {users ? `${users.length} registered` : "Loading"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className={cn(
            "rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-[#C7D4CF] transition-colors hover:border-white/25 hover:bg-white/5 hover:text-[#F4F1E8]",
            focusRing
          )}
        >
          Refresh
        </button>
      </div>

      {notice ? (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={cn(
            "mx-5 mt-4 rounded-xl border px-3.5 py-2.5 text-sm",
            notice.tone === "error"
              ? "border-[#B3352A]/40 bg-[#B3352A]/10 text-[#F3B4AA]"
              : "border-[#7FD1B9]/25 bg-[#7FD1B9]/10 text-[#A7E3D3]"
          )}
        >
          {notice.text}
        </p>
      ) : null}

      {loadError ? (
        <div className="px-5 py-8 text-center">
          <p role="alert" className="text-sm text-[#F3B4AA]">
            {loadError}
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className={cn(
                "rounded-full bg-[#F2B441] px-4 py-2 text-sm font-semibold text-[#08110F] transition-colors hover:bg-[#F7C567]",
                focusRing
              )}
            >
              Try again
            </button>
            <Link
              href="/sign-in"
              className={cn(
                "rounded-full border border-white/15 px-4 py-2 text-sm text-[#C7D4CF] transition-colors hover:border-white/25 hover:text-[#F4F1E8]",
                focusRing
              )}
            >
              Sign in
            </Link>
          </div>
        </div>
      ) : users === null ? (
        <ul aria-hidden="true" className="divide-y divide-white/5">
          {[0, 1, 2].map((row) => (
            <li key={row} className="px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="size-9 shrink-0 animate-pulse rounded-full bg-white/10" />
                <span className="flex flex-1 flex-col gap-2">
                  <span className="h-3 w-32 animate-pulse rounded-full bg-white/10" />
                  <span className="h-2.5 w-48 animate-pulse rounded-full bg-white/5" />
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : users.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-[#8FA39B]">
          No accounts have registered yet.
        </p>
      ) : (
        <ul className="divide-y divide-white/5">
          {users.map((user) => {
            const draft = drafts[user.id] ?? user.role
            const saving = savingId === user.id
            const dirty = draft !== user.role

            return (
              <li key={user.id} className="px-5 py-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar user={user} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-sm font-medium text-[#F4F1E8]">
                        <span className="truncate">{user.name}</span>
                        {user.id === currentUserId ? (
                          <span className="rounded-full border border-white/15 px-1.5 py-0.5 font-mono text-[9px] tracking-[0.14em] text-[#8FA39B] uppercase">
                            You
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            "hidden rounded-full border px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] uppercase sm:inline-flex",
                            roleTone[user.role]
                          )}
                        >
                          {user.role}
                        </span>
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#8FA39B]">
                        {user.email}
                      </p>
                      <p className="mt-1 font-mono text-[9px] tracking-[0.16em] text-[#7E938B] uppercase">
                        Joined {formatDate(user.createdAt)}
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={(event) => {
                      event.preventDefault()
                      saveRole(user)
                    }}
                    className="flex items-center gap-2 md:justify-end"
                  >
                    <label htmlFor={`role-${user.id}`} className="sr-only">
                      Role for {user.name}
                    </label>
                    <select
                      id={`role-${user.id}`}
                      value={draft}
                      disabled={saving}
                      onChange={(event) =>
                        setDraft(user.id, event.target.value as UserRole)
                      }
                      className={cn(
                        "h-9 rounded-lg border border-white/15 bg-[#08110F] px-2.5 text-sm text-[#F4F1E8] transition-colors hover:border-white/25 disabled:opacity-60",
                        focusRing
                      )}
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role.charAt(0) + role.slice(1).toLowerCase()}
                        </option>
                      ))}
                    </select>

                    <Button
                      type="submit"
                      disabled={!dirty || saving}
                      className="h-9 rounded-lg border border-[#F2B441]/30 bg-[#F2B441]/10 px-3.5 text-sm font-semibold text-[#F7D28B] hover:bg-[#F2B441]/20 disabled:border-white/10 disabled:bg-white/5 disabled:text-[#7E938B] focus-visible:ring-[#F2B441] focus-visible:ring-offset-[#08110F]"
                    >
                      {saving ? "Saving…" : "Save"}
                    </Button>
                  </form>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

"use client"

import * as React from "react"
import { LoaderCircle, SendHorizontal, Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"
import { AssistantMessage } from "./assistant-message"

type ChatMessage = {
  id: number
  role: "user" | "assistant"
  content: string
  sources?: ChatSource[]
  liveData?: LiveData
}

type ChatSource = {
  id: string
  question: string
}

type LiveData = {
  kind: "own-booking" | "latest-payment"
  found: boolean
}

const MAX_MESSAGE_LENGTH = 2000

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B441] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08110F]"

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function errorMessage(value: unknown) {
  if (!isRecord(value) || !isRecord(value.error)) return null
  return typeof value.error.message === "string" ? value.error.message : null
}

function readSources(value: unknown): ChatSource[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((entry) =>
    isRecord(entry) &&
    typeof entry.id === "string" &&
    typeof entry.question === "string"
      ? [{ id: entry.id, question: entry.question }]
      : []
  )
}

function readLiveData(value: unknown): LiveData | undefined {
  if (!isRecord(value)) return undefined
  if (value.kind !== "own-booking" && value.kind !== "latest-payment") {
    return undefined
  }
  if (typeof value.found !== "boolean") return undefined
  return { kind: value.kind, found: value.found }
}

export function ChatPanel() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [input, setInput] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const nextId = React.useRef(0)
  const listRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages, pending])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const content = input.trim()
    if (!content || pending) return

    const userMessage: ChatMessage = {
      id: nextId.current++,
      role: "user",
      content,
    }

    setMessages((current) => [...current, userMessage])
    setInput("")
    setError(null)
    setPending(true)
    inputRef.current?.focus()

    try {
      const response = await fetch("/api/v1/chats", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({ message: content }),
      })
      const body = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          errorMessage(body) ??
            `The assistant could not reply (HTTP ${response.status}).`
        )
      }

      if (!isRecord(body) || typeof body.message !== "string") {
        throw new Error("The chat response was not in the expected format.")
      }

      const reply = body.message
      const sources = readSources(body.matchedFaq)
      const liveData = readLiveData(body.liveData)

      setMessages((current) => [
        ...current,
        { id: nextId.current++, role: "assistant", content: reply, sources, liveData },
      ])
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The assistant could not reply. Try again."
      )
    } finally {
      setPending(false)
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <div className="flex h-[calc(100svh-13rem)] min-h-[28rem] flex-col rounded-2xl border border-white/10 bg-white/[0.02]">
      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        className="flex-1 overflow-y-auto p-5"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <span className="grid size-11 place-items-center rounded-xl border border-[#F2B441]/25 bg-[#F2B441]/10 text-[#F2B441]">
              <Sparkles aria-hidden="true" className="size-5" />
            </span>
            <p className="text-sm font-medium text-[#F4F1E8]">
              Ask about trains, bookings, and payments
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-[#8FA39B]">
              Answers come from railway support. Your conversation stays in this
              browser tab.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-4">
            {messages.map((message) => (
              <li
                key={message.id}
                className={cn(
                  "max-w-[85%] rounded-2xl border px-4 py-3 text-sm leading-relaxed",
                  message.role === "user"
                    ? "ml-auto border-[#F2B441]/25 bg-[#F2B441]/10 whitespace-pre-wrap text-[#F4F1E8]"
                    : "border-white/10 bg-white/[0.03] text-[#D7E0DC]"
                )}
              >
                {message.role === "user" ? (
                  message.content
                ) : (
                  <>
                    <AssistantMessage content={message.content} />
                    {message.liveData?.found ||
                    (message.sources && message.sources.length > 0) ? (
                      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-2.5">
                        {message.liveData?.found ? (
                          <span className="rounded-full border border-[#7FD1B9]/25 bg-[#7FD1B9]/10 px-2 py-0.5 text-[11px] text-[#A9E3D3]">
                            Live:{" "}
                            {message.liveData.kind === "latest-payment"
                              ? "latest payment"
                              : "your latest booking"}
                          </span>
                        ) : null}
                        {message.sources && message.sources.length > 0 ? (
                          <>
                            <span className="text-[10px] font-medium tracking-[0.16em] text-[#7E938B] uppercase">
                              From FAQ
                            </span>
                            {message.sources.map((source) => (
                              <span
                                key={source.id}
                                title={source.question}
                                className="max-w-56 truncate rounded-full border border-[#F2B441]/20 bg-[#F2B441]/[0.07] px-2 py-0.5 text-[11px] text-[#D9C89C]"
                              >
                                {source.question}
                              </span>
                            ))}
                          </>
                        ) : null}
                      </div>
                    ) : null}
                  </>
                )}
              </li>
            ))}
            {pending ? (
              <li
                role="status"
                className="flex w-fit max-w-[85%] items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#8FA39B]"
              >
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin text-[#F2B441] motion-reduce:animate-none"
                />
                Assistant is thinking…
              </li>
            ) : null}
          </ul>
        )}
      </div>

      {error ? (
        <p
          role="alert"
          className="border-t border-[#F3B4AA]/20 bg-[#F3B4AA]/[0.05] px-4 py-3 text-sm leading-relaxed text-[#F3B4AA]"
        >
          {error}
        </p>
      ) : null}

      <form
        onSubmit={handleSubmit}
        aria-busy={pending}
        className="flex items-end gap-3 border-t border-white/10 p-4"
      >
        <label htmlFor="chat-message" className="sr-only">
          Message
        </label>
        <textarea
          id="chat-message"
          ref={inputRef}
          rows={1}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Ask a question… (Enter to send, Shift+Enter for a new line)"
          className="max-h-40 min-h-11 flex-1 resize-none rounded-xl border border-white/10 bg-[#08110F] px-3.5 py-2.5 text-sm text-[#F4F1E8] placeholder:text-[#7E938B] focus-visible:border-[#F2B441]/40 focus-visible:outline-none"
        />
        <button
          type="submit"
          disabled={pending || input.trim().length === 0}
          aria-label={pending ? "Waiting for the assistant" : "Send message"}
          className={cn(
            "inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#F2B441] text-[#08110F] transition-colors hover:bg-[#F7C567] disabled:cursor-not-allowed disabled:opacity-40",
            focusRing
          )}
        >
          {pending ? (
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin motion-reduce:animate-none"
            />
          ) : (
            <SendHorizontal aria-hidden="true" className="size-4" />
          )}
          <span className="sr-only">
            {pending ? "Waiting for the assistant" : "Send message"}
          </span>
        </button>
      </form>
    </div>
  )
}

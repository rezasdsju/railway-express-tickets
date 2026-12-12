import { GoogleGenAI } from "@google/genai"
import { Router } from "express"
import type { Request, Response } from "express"

import { getSessionUser, sendError } from "../../api/session.ts"
import { getGeminiKey } from "../../config/env.ts"
import { buildSystemInstruction, searchFaq } from "./chat.faq.ts"
import { runChatLookup } from "./chat.lookup.ts"

export const chatRouter = Router()

const MAX_MESSAGE_LENGTH = 2000

// Best-effort per-user throttle. Vercel may run several API instances, so this
// bounds runaway usage per instance instead of enforcing a global quota.
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000
const RATE_LIMIT_MAX = 60
const chatUsage = new Map<string, { count: number; resetAt: number }>()

function consumeChatQuota(userId: string) {
    const now = Date.now()

    if (chatUsage.size > 10_000) {
        for (const [key, entry] of chatUsage) {
            if (entry.resetAt <= now) chatUsage.delete(key)
        }
    }

    const entry = chatUsage.get(userId)
    if (!entry || entry.resetAt <= now) {
        chatUsage.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
        return true
    }

    if (entry.count >= RATE_LIMIT_MAX) return false

    entry.count += 1
    return true
}

// Chat is for signed-in users only; identity and role stay server-owned.
async function authorizeChat(req: Request, res: Response) {
    const user = await getSessionUser(req)

    if (!user) {
        sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
        return null
    }

    if (!consumeChatQuota(user.id)) {
        sendError(res, 429, "RATE_LIMITED", "Too many messages. Try again later.")
        return null
    }

    return user
}

type ParsedMessage = { ok: true; message: string } | { ok: false; error: string }

function parseMessage(value: unknown): ParsedMessage {
    const message = typeof value === "string" ? value.trim() : ""

    if (!message) {
        return { ok: false, error: "message is required." }
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
        return {
            ok: false,
            error: `message must be at most ${MAX_MESSAGE_LENGTH} characters.`,
        }
    }

    return { ok: true, message }
}

const getChatClient = () => {
    const { gemini_api_key, gemini_model } = getGeminiKey()

    if (!gemini_api_key || !gemini_model) {
        return null
    }

    return {
        model: gemini_model,
        ai: new GoogleGenAI({ apiKey: gemini_api_key }),
    }
}

// One chat turn: message text in the body, assistant text out.
chatRouter.post('/', async (req, res) => {
    const user = await authorizeChat(req, res)
    if (!user) return

    const parsed = parseMessage(req.body?.message)
    if (!parsed.ok) {
        return sendError(res, 400, "VALIDATION_ERROR", parsed.error)
    }
    const message = parsed.message

    const client = getChatClient()
    if (!client) {
        return sendError(res, 500, "INTERNAL_ERROR", "The chat model is not configured.")
    }

    try {
        const faqMatches = searchFaq(message)
        const lookup = await runChatLookup(message, user).catch((error) => {
            console.error("chat: lookup failed", error)
            return null
        })
        const interaction = await client.ai.interactions.create({
            model: client.model,
            input: message,
            system_instruction: buildSystemInstruction(faqMatches, lookup?.context),
        })

        res.send({
            message: interaction.output_text ?? "",
            interactionId: interaction.id,
            matchedFaq: faqMatches.map(({ id, question }) => ({ id, question })),
            liveData: lookup ? { kind: lookup.kind, found: lookup.found } : null,
        })
    } catch (error) {
        console.error("chat: interaction failed", error)
        sendError(res, 502, "UPSTREAM_UNAVAILABLE", "The chat model could not respond.")
    }
})

chatRouter.get('/general', async (req, res) => {
    const user = await authorizeChat(req, res)
    if (!user) return

    const parsed = parseMessage(req.query.message)
    if (!parsed.ok) {
        return sendError(res, 400, "VALIDATION_ERROR", parsed.error)
    }
    const message = parsed.message

    const client = getChatClient()
    if (!client) {
        return sendError(res, 500, "INTERNAL_ERROR", "The chat model is not configured.")
    }

    try {
        const faqMatches = searchFaq(message)
        const lookup = await runChatLookup(message, user).catch((error) => {
            console.error("chat: lookup failed", error)
            return null
        })
        const interaction = await client.ai.interactions.create({
            model: client.model,
            input: message,
            system_instruction: buildSystemInstruction(faqMatches, lookup?.context),
        })

        res.send({
            message: interaction.output_text ?? "",
            matchedFaq: faqMatches.map(({ id, question }) => ({ id, question })),
            liveData: lookup ? { kind: lookup.kind, found: lookup.found } : null,
        })
    } catch (error) {
        console.error("chat: general interaction failed", error)
        sendError(res, 502, "UPSTREAM_UNAVAILABLE", "The chat model could not respond.")
    }
})

chatRouter.get('/stream', async (req, res) => {
    const user = await authorizeChat(req, res)
    if (!user) return

    const parsed = parseMessage(req.query.message)
    if (!parsed.ok) {
        return sendError(res, 400, "VALIDATION_ERROR", parsed.error)
    }
    const message = parsed.message

    const client = getChatClient()
    if (!client) {
        return sendError(res, 500, "INTERNAL_ERROR", "The chat model is not configured.")
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.setHeader('Cache-Control', 'no-cache')
    res.flushHeaders()

    try {
        const faqMatches = searchFaq(message)
        const lookup = await runChatLookup(message, user).catch((error) => {
            console.error("chat: lookup failed", error)
            return null
        })
        const stream = await client.ai.interactions.create({
            model: client.model,
            input: message,
            system_instruction: buildSystemInstruction(faqMatches, lookup?.context),
            stream: true,
        })

        for await (const event of stream) {
            if (event.event_type === 'step.delta' && event.delta.type === 'text') {
                res.write(event.delta.text)
            }
        }
    } catch (error) {
        console.error("chat: streaming interaction failed", error)
        res.write("\nThe chat model could not respond.")
    } finally {
        res.end()
    }
})

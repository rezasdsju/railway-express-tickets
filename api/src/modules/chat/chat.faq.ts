// Internal support FAQ. Answers must stay aligned with
// docs/domain/BUSINESS_RULES.md — no policy may be invented here.
export type FaqEntry = {
    id: string
    question: string
    answer: string
    keywords: string[]
}

export type FaqMatch = {
    id: string
    question: string
    answer: string
    score: number
}

export const FAQ_ENTRIES: FaqEntry[] = [
    {
        id: "refund-policy",
        question: "Can I get a refund?",
        answer: "There is no refund button or refund flow in the app. The only refund case is a paid booking that could not be confirmed because seats ran out: \"Ticket is not available anymore. Your money will be refunded in 48 hours.\" Any other refund is handled manually outside the app by support staff.",
        keywords: ["refund", "refunds", "money back", "get my money", "refund policy", "repayment"],
    },
    {
        id: "cancel-booking",
        question: "Can I cancel my booking?",
        answer: "No. Confirmed bookings cannot be edited, cancelled, refunded, or deleted in this product. Cancellation, refund workflows, and waitlists are not part of the current version.",
        keywords: ["cancel", "cancellation", "delete booking", "cancel ticket", "cancel my booking"],
    },
    {
        id: "trains-after-midnight",
        question: "Do you have trains after midnight?",
        answer: "No. Trains do not run between 00:00 and 06:00. The earliest departures start at 06:00, so any journey must be planned after that.",
        keywords: [
            "midnight",
            "after midnight",
            "6 am",
            "six am",
            "5 am",
            "4 am",
            "3 am",
            "2 am",
            "1 am",
            "00:00",
            "06:00",
            "night train",
            "overnight",
            "late night",
        ],
    },
    {
        id: "seat-availability",
        question: "How many seats are left?",
        answer: "Remaining seats are derived from confirmed tickets: each train has a fixed capacity of 100, minus the tickets in confirmed bookings. Availability shown while booking is advisory — a seat is only yours after payment succeeds.",
        keywords: ["seats left", "seat available", "availability", "remaining seats", "sold out", "how many seats", "seats remaining"],
    },
    {
        id: "seat-selection",
        question: "Can I choose my seat or travel class?",
        answer: "No. Seat numbers and travel classes are not part of this product. A ticket reserves a place on the train, not a specific seat.",
        keywords: ["seat number", "choose seat", "window seat", "class", "coach", "berth", "seat selection"],
    },
    {
        id: "payment-methods",
        question: "How do I pay for a booking?",
        answer: "After you submit passenger names, payment goes through the SSLCommerz checkout. A booking stays PENDING_PAYMENT until the payment provider reports a successful payment.",
        keywords: ["pay", "payment", "card", "bkash", "mobile banking", "sslcommerz", "checkout", "payment method"],
    },
    {
        id: "pending-booking",
        question: "Why is my booking still pending?",
        answer: "A booking is created as PENDING_PAYMENT and only advances after the payment provider confirms success. If the payment was not completed, the booking is not confirmed.",
        keywords: ["pending", "pending payment", "unpaid", "payment failed", "not confirmed", "still pending"],
    },
    {
        id: "booking-reference",
        question: "When do I get a booking reference?",
        answer: "A booking reference is assigned once payment succeeds and the booking is confirmed. Unpaid bookings do not have one yet.",
        keywords: ["booking reference", "reference number", "booking id", "confirmation number", "pnr"],
    },
    {
        id: "find-my-booking",
        question: "I forgot my last booking id.",
        answer: "Sign in and open Bookings in your dashboard. All of your journeys, their references, passenger names, and paid amounts are listed there.",
        keywords: ["forgot booking", "last booking", "booking id", "find booking", "my bookings", "booking history", "lost reference"],
    },
    {
        id: "change-booking",
        question: "Can I change my booking or passenger names?",
        answer: "No. A confirmed booking cannot be edited in this product — passenger names, dates, and paid amounts are fixed once confirmed.",
        keywords: ["change booking", "edit booking", "passenger name", "change date", "modify booking", "wrong name"],
    },
    {
        id: "waitlist",
        question: "Is there a waitlist for full trains?",
        answer: "No. There is no waitlist. If a train is full, you cannot reserve a seat until availability exists.",
        keywords: ["waitlist", "waiting list", "full train", "train is full", "no seats"],
    },
    {
        id: "capacity",
        question: "How many seats does a train have?",
        answer: "Every train has a fixed capacity of 100 seats. No role can change capacity.",
        keywords: ["capacity", "100 seats", "seat count", "total seats", "how many seats does a train have"],
    },
    {
        id: "multiple-passengers",
        question: "Can I book tickets for my family or friends?",
        answer: "Yes. You can book several seats in one booking and provide one passenger name per ticket. All tickets in the booking are paid together.",
        keywords: ["multiple passengers", "family", "friends", "group booking", "several tickets", "book for someone", "children"],
    },
    {
        id: "booking-privacy",
        question: "Who can see my bookings?",
        answer: "You can only see your own bookings. Operators and Admins can review bookings across the network for support and operations.",
        keywords: ["privacy", "who can see", "see my booking", "my data", "other people"],
    },
    {
        id: "contact-support",
        question: "How do I contact support?",
        answer: "This assistant covers common questions about trains, payments, and bookings. For account or payment issues that need a person, contact station staff or Railway Express support.",
        keywords: ["contact", "human", "support", "agent", "talk to someone", "phone number", "email support"],
    },
]

const STOP_WORDS = new Set([
    "a",
    "an",
    "and",
    "are",
    "as",
    "at",
    "be",
    "can",
    "do",
    "does",
    "for",
    "from",
    "get",
    "have",
    "i",
    "in",
    "is",
    "it",
    "me",
    "my",
    "of",
    "on",
    "or",
    "the",
    "to",
    "we",
    "what",
    "when",
    "where",
    "who",
    "why",
    "will",
    "with",
    "you",
])

const MIN_SCORE = 3

function normalize(value: string) {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
}

function stem(token: string) {
    return token.length > 3 && token.endsWith("s") && !token.endsWith("ss")
        ? token.slice(0, -1)
        : token
}

function tokenize(value: string) {
    return new Set(
        normalize(value)
            .split(" ")
            .map(stem)
            .filter((token) => token && !STOP_WORDS.has(token))
    )
}

function scoreEntry(entry: FaqEntry, text: string, tokens: Set<string>) {
    let score = 0

    for (const keyword of entry.keywords) {
        const phrase = normalize(keyword)
        if (!phrase) continue
        // A multi-word phrase is a stronger signal than a single keyword.
        if (text.includes(phrase)) score += phrase.includes(" ") ? 3 : 2
    }

    const questionTokens = tokenize(entry.question)
    let overlap = 0
    for (const token of questionTokens) {
        if (tokens.has(token)) overlap += 1
    }
    if (questionTokens.size > 0) {
        score += (overlap / questionTokens.size) * 2
    }

    return score
}

// Deterministic, dependency-free matcher. It only decides which FAQ text is
// handed to the model as grounding context; the model writes the reply.
export function searchFaq(message: string, limit = 3): FaqMatch[] {
    const text = ` ${normalize(message)} `
    const tokens = tokenize(message)

    return FAQ_ENTRIES.map((entry) => ({
        id: entry.id,
        question: entry.question,
        answer: entry.answer,
        score: scoreEntry(entry, text, tokens),
    }))
        .filter((match) => match.score >= MIN_SCORE)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
}

export function buildSystemInstruction(
    matches: FaqMatch[],
    liveContext?: string | null
) {
    const context = matches.length
        ? matches
              .map(
                  (match) =>
                      `[${match.id}] ${match.question}\n${match.answer}`
              )
              .join("\n\n")
        : "(no FAQ entry matched this question)"

    const lines = [
        "You are the Railway Express support assistant for a Bangladeshi railway ticket service.",
        "Use only the FAQ CONTEXT below for questions about policies, refunds, cancellations, payments, train times, capacity, or bookings.",
        "- Answer in the user's language, using short markdown.",
        "- Repeat quoted policy text exactly as written.",
        "- If the FAQ CONTEXT does not cover the question, say you do not have that information and suggest contacting support. Never guess.",
        "- Never promise a refund, cancellation, or booking change, and never claim to perform one.",
        "- Seat availability is advisory until payment succeeds.",
    ]

    if (liveContext) {
        lines.push(
            "",
            "LIVE DATA CONTEXT",
            "This was read from the database for this signed-in user during this request. Treat it as authoritative and do not contradict it.",
            liveContext,
            "- When the question is about a booking or transaction, answer from LIVE DATA CONTEXT and quote identifiers exactly as shown.",
            "- Never invent a booking reference or transaction id. If LIVE DATA CONTEXT says no record was found, say so plainly.",
            "- Passenger booking data belongs to the signed-in user: refer to it as their bookings.",
            "- A block labelled 'Latest successful payment on the network' is staff-only network data: describe it as the latest passenger payment, never as the user's own payment."
        )
    }

    lines.push("", "FAQ CONTEXT", context)

    return lines.join("\n")
}

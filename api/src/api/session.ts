import { randomUUID } from "node:crypto"

import { fromNodeHeaders } from "better-auth/node"
import type { Request, Response } from "express"

import { auth } from "../config/auth.ts"

// Session identity is always derived from Better Auth on the server; role and
// user id never come from the request body.
export async function getSessionUser(req: Request) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  })
  return session?.user ?? null
}

export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string
) {
  return res.status(status).send({
    error: { code, message, requestId: randomUUID() },
  })
}

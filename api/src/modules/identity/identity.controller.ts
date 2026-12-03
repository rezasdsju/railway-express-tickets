import { randomUUID } from "node:crypto"

import { fromNodeHeaders } from "better-auth/node"
import type { Request, Response } from "express"

import { auth } from "../../config/auth.ts"
import { isUserRole, USER_ROLES } from "./identity.model.ts"
import identityService from "./identity.service.ts"

function sendError(
  res: Response,
  status: number,
  code: string,
  message: string
) {
  return res.status(status).send({
    error: { code, message, requestId: randomUUID() },
  })
}

// NOTE: sign-in is required, but the Admin-only rule from BINV-016 is
// intentionally not enforced yet, matching the current dashboard scope.
// Tighten this to `session.user.role === "ADMIN"` before this ships.
async function getSessionUser(req: Request) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  })
  return session?.user ?? null
}

const listUsers = async (req: Request, res: Response) => {
  if (!(await getSessionUser(req))) {
    return sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
  }

  const users = await identityService.listUsers()
  res.send({ data: users })
}

const updateUserRole = async (req: Request, res: Response) => {
  if (!(await getSessionUser(req))) {
    return sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
  }

  const userId = req.params.userId
  if (typeof userId !== "string") {
    return sendError(res, 400, "INVALID_REQUEST", "A user id is required.")
  }

  const { role } = (req.body ?? {}) as { role?: unknown }

  if (!isUserRole(role)) {
    return sendError(
      res,
      400,
      "VALIDATION_ERROR",
      `Role must be one of ${USER_ROLES.join(", ")}.`
    )
  }

  const user = await identityService.changeRole(userId, role)

  if (!user) {
    return sendError(res, 404, "NOT_FOUND", "That user does not exist.")
  }

  res.send({ data: user })
}

export default {
  listUsers,
  updateUserRole,
}

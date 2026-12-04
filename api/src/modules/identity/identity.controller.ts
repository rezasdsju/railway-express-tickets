import type { Request, Response } from "express"

import { getSessionUser, sendError } from "../../api/session.ts"
import { isUserRole, USER_ROLES } from "./identity.model.ts"
import identityService from "./identity.service.ts"

// BINV-016: only Admin manages users and roles. The role is read from the
// server-side session, never from the request.
async function requireAdmin(req: Request, res: Response) {
  const user = await getSessionUser(req)

  if (!user) {
    sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
    return false
  }

  if ((user as { role?: string }).role !== "ADMIN") {
    sendError(res, 403, "FORBIDDEN", "Only Admins can manage users and roles.")
    return false
  }

  return true
}

const listUsers = async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return

  const users = await identityService.listUsers()
  res.send({ data: users })
}

const updateUserRole = async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return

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

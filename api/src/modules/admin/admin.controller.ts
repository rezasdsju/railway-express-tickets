import type { Request, Response } from "express"

import { getSessionUser, sendError } from "../../api/session.ts"
import adminService from "./admin.service.ts"

// Staff-only dashboard summary (Admin and Operator share /dashboard).
const getOverview = async (req: Request, res: Response) => {
  const user = await getSessionUser(req)

  if (!user) {
    return sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
  }

  const role = (user as { role?: string }).role
  if (role !== "OPERATOR" && role !== "ADMIN") {
    return sendError(res, 403, "FORBIDDEN", "You cannot read dashboard stats.")
  }

  const stats = await adminService.getOverviewStats()

  res.send({ data: stats })
}

export default {
  getOverview,
}

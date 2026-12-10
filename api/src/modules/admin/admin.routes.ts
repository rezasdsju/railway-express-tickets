import { Router } from "express"

import adminController from "./admin.controller.ts"

export const adminRouter = Router()

adminRouter.get("/stats", adminController.getOverview)

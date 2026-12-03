import { Router } from "express"

import identityController from "./identity.controller.ts"

export const identityRouter = Router()

identityRouter.get("/", identityController.listUsers)
identityRouter.patch("/:userId/role", identityController.updateUserRole)

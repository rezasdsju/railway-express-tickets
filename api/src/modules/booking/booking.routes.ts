import { Router } from "express"

import bookingController from "./booking.controller.ts"

export const bookingRouter = Router()

bookingRouter.post("/", bookingController.createBooking)
bookingRouter.get("/", bookingController.listBookings)
bookingRouter.get("/:bookingId", bookingController.getBooking)

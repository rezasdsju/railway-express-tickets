import type { Request, Response } from "express";

import { getSessionUser, sendError } from "../../api/session.ts"
import paymentService from "./payment.service.ts";

// Payment records are financial data: Admin-only reads (docs/api/API_DESIGN.md
// §4.3). Role always comes from the server-side session.
const getAllPayments = async (req: Request, res: Response) => {
    const user = await getSessionUser(req)

    if (!user) {
        return sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
    }

    if ((user as { role?: string }).role !== "ADMIN") {
        return sendError(
            res,
            403,
            "FORBIDDEN",
            "Only Admins can read payment records."
        )
    }

    const payments = await paymentService.loadAllPayments()
    res.send({
        data: payments
    })
}

export default {
    getAllPayments
}

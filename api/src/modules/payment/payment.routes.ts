import { randomUUID } from "node:crypto"

import { Router } from "express";
import { ObjectId } from "mongodb";
import SSLCommerzPayment from "sslcommerz-lts";
import { bookingsCollection } from "../booking/booking.model.ts";
import { trainCollection } from "../train/train.model.ts";
import paymentController from "./payment.controller.ts";
import 'dotenv/config'

export const paymentRouter = Router()
paymentRouter.get('/', paymentController.getAllPayments)

const clientHostUrl = process.env.CLIENT_HOST_URL ?? 'http://localhost:3000'
const serverHostUrl = process.env.SERVER_HOST_URL ?? 'http://localhost:5000'

paymentRouter.post('/success', async (req, res) => {
    const { val_id } = req.body ?? {}
    if (!val_id) {
        return res.redirect(`${clientHostUrl}/payment/failure`)
    }

    try {
        const validationResponse = await getSSLCz().validate({ val_id })
        console.log('payment validation:', validationResponse)

        const isPaid =
            validationResponse.status === 'VALID' ||
            validationResponse.status === 'VALIDATED'
        if (!isPaid) {
            return res.redirect(`${clientHostUrl}/payment/failure`)
        }

        // tran_id is persisted on the booking at init, so it is the correlation
        // key for the callback (docs/database/TRANSACTION_STRATEGY.md §5).
        const booking = await bookingsCollection.findOne({
            providerTransactionId: validationResponse.tran_id,
        })
        if (booking) {
            const now = new Date()
            await bookingsCollection.updateOne(
                { _id: booking._id, status: 'PENDING_PAYMENT' },
                {
                    $set: {
                        status: 'CONFIRMED',
                        totalPaid: {
                            amountMinor: Math.round(Number(validationResponse.amount) * 100),
                            currency: 'BDT',
                        },
                        paymentSucceededAt: now,
                        confirmedAt: now,
                        updatedAt: now,
                    },
                }
            )
        }

        res.redirect(`${clientHostUrl}/payment/success`)
    } catch (error) {
        console.error('payment validation failed:', error)
        res.redirect(`${clientHostUrl}/payment/failure`)
    }
})

const getSSLCz = ()=>{
    const sslcz = new SSLCommerzPayment(
        process.env.SSLCOMMERZ_STORE_ID,
        process.env.SSLCOMMERZ_STORE_PASS,
        process.env.SSLCOMMERZ_STORE_IS_LIVE === 'true'
    )
    return sslcz
}

paymentRouter.post('/init', async (req, res) => {
    console.log('payment init body:', req.body)

    const bookingId = req.body?.bookingId
    if (typeof bookingId !== 'string' || !ObjectId.isValid(bookingId)) {
        return res.status(400).send({ success: false, message: 'A valid bookingId is required.' })
    }

    const booking = await bookingsCollection.findOne({ _id: new ObjectId(bookingId) })
    if (!booking) {
        return res.status(404).send({ success: false, message: 'Booking not found.' })
    }

    const train = await trainCollection.findOne({ _id: booking.trainId })
    if (!train) {
        return res.status(404).send({ success: false, message: 'Train not found.' })
    }

    // Fares are stored in minor units (paisa); SSLCommerz expects BDT.
    const totalAmount = (train.fare.amountMinor * booking.quantity) / 100
    const tranId = `txn_${randomUUID()}`
    console.log('payment init:', { bookingId, totalAmount, tranId })

    // Persist the gateway transaction id so the success callback can correlate
    // the provider response to this booking (INDEX_STRATEGY.md §3.2).
    await bookingsCollection.updateOne(
        { _id: booking._id },
        { $set: { providerTransactionId: tranId, updatedAt: new Date() } }
    )

    const data = {
        total_amount: totalAmount,
        currency: 'BDT',
        tran_id: tranId,
        // SSLCommerz POSTs the browser back to these URLs. Success is handled
        // by the API; fail/cancel go through the client return handler.
        success_url: `${serverHostUrl}/api/v1/payments/success`,
        fail_url: `${clientHostUrl}/payment/return?outcome=failure`,
        cancel_url: `${clientHostUrl}/payment/return?outcome=cancel`,
        ipn_url: `${serverHostUrl}/api/v1/payments/sslcommerz/ipn`,
        shipping_method: 'Courier',
        product_name: 'Computer.',
        product_category: 'Electronic',
        product_profile: 'general',
        cus_name: 'Customer Name',
        cus_email: 'customer@example.com',
        cus_add1: 'Dhaka',
        cus_add2: 'Dhaka',
        cus_city: 'Dhaka',
        cus_state: 'Dhaka',
        cus_postcode: '1000',
        cus_country: 'Bangladesh',
        cus_phone: '01711111111',
        cus_fax: '01711111111',
        ship_name: 'Customer Name',
        ship_add1: 'Dhaka',
        ship_add2: 'Dhaka',
        ship_city: 'Dhaka',
        ship_state: 'Dhaka',
        ship_postcode: 1000,
        ship_country: 'Bangladesh',
    };
    const isLive = process.env.SSLCOMMERZ_STORE_IS_LIVE === 'true'
    const sslcz = new SSLCommerzPayment(
        process.env.SSLCOMMERZ_STORE_ID,
        process.env.SSLCOMMERZ_STORE_PASS,
        // process.env.SSLCOMMERZ_STORE_IS_LIVE
        isLive
    )
    console.log(
        process.env.SSLCOMMERZ_STORE_ID,
        process.env.SSLCOMMERZ_STORE_PASS,
        process.env.SSLCOMMERZ_STORE_IS_LIVE
    )
    sslcz.init(data).then(apiResponse => {
        console.log(apiResponse)
        // Redirect the user to payment gateway
        let GatewayPageURL = apiResponse.GatewayPageURL
        res.send({
            success: true,
            url: GatewayPageURL,
            res: apiResponse
        },
        )
        console.log('Redirecting to: ', GatewayPageURL)
    });
})

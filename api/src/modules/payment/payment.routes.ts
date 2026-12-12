import { randomUUID } from "node:crypto"

import { Router } from "express";
import { ObjectId } from "mongodb";
import SSLCommerzPayment from "sslcommerz-lts";
import { getSessionUser, sendError } from "../../api/session.ts";
import { bookingsCollection } from "../booking/booking.model.ts";
import { trainCollection } from "../train/train.model.ts";
import paymentController from "./payment.controller.ts";
import 'dotenv/config'

export const paymentRouter = Router()
paymentRouter.get('/', paymentController.getAllPayments)

const clientHostUrl = process.env.CLIENT_HOST_URL ?? 'http://localhost:3000'
const serverHostUrl = process.env.SERVER_HOST_URL ?? 'http://localhost:5000'

paymentRouter.post('/success', async (req, res) => {
    const { val_id } = req.body
    const validationData = {
        val_id
    }
    const validationResponse = getSSLCz().validate(validationData)
    if (validationResponse.status === 'VALID' || validationResponse.status === 'Vlidated') {
        // payments status update
    }
    res.redirect(`${clientHostUrl}/payment/success`)
})

const getSSLCz = () => {
    const sslcz = new SSLCommerzPayment(
        process.env.SSLCOMMERZ_STORE_ID,
        process.env.SSLCOMMERZ_STORE_PASS,
        process.env.SSLCOMMERZ_STORE_IS_LIVE
    )
    return sslcz
}

paymentRouter.post('/init', async (req, res) => {
    console.log('payment init body:', req.body)

    // Checkout is for signed-in users only. The session decides who may pay.
    const user = await getSessionUser(req)
    if (!user) {
        return sendError(res, 401, "UNAUTHENTICATED", "Sign in to continue.")
    }

    const bookingId = req.body?.bookingId
    if (typeof bookingId !== 'string' || !ObjectId.isValid(bookingId)) {
        return res.status(400).send({ success: false, message: 'A valid bookingId is required.' })
    }

    const booking = await bookingsCollection.findOne({ _id: new ObjectId(bookingId) })
    if (!booking) {
        return res.status(404).send({ success: false, message: 'Booking not found.' })
    }

    // Passengers may only pay for their own booking; staff may start checkout for
    // any booking. A passenger asking for someone else's booking gets 404 so the
    // record's existence is not exposed.
    const role = (user as { role?: string }).role
    const isStaff = role === 'OPERATOR' || role === 'ADMIN'
    if (!isStaff && booking.userId !== user.id) {
        return res.status(404).send({ success: false, message: 'Booking not found.' })
    }

    // Only an unpaid booking can start checkout (API_DESIGN §5.3).
    if (booking.status !== 'PENDING_PAYMENT') {
        return res.status(409).send({
            success: false,
            code: 'BOOKING_NOT_PENDING',
            message: 'This booking is no longer awaiting payment.',
        })
    }

    const train = await trainCollection.findOne({ _id: booking.trainId })
    if (!train) {
        return res.status(404).send({ success: false, message: 'Train not found.' })
    }

    // Fares are stored in minor units (paisa); SSLCommerz expects BDT.
    const totalAmount = (train.fare.amountMinor * booking.quantity) / 100
    const tranId = `txn_${randomUUID()}`
    console.log('payment init:', { bookingId, totalAmount, tranId })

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


paymentRouter.get('/agg', async (req, res) => {
//     const pipeline = [
//         {
//             $match: {
//                 status: 'CONFIRMED'
//             },
//         {
//             $sort: {
//                 createdAt: -1
//             }
//         },
//         {
//             $project: {
//                 _id: 0,
//                 status: 1,
//                 quantity: 1,
//                 createdAt: 1
//             }
//         },
//         {
//             $limit:5
//         },
//         {
//             $skip:5
//         }
// }
//     ]
// const pipeline = [
//     {
//         $group:{
//             _id: '$status',
//             totalBookings:{
//                 $sum:1
//             },
//             totalpassenger:{
//                 $sum:'$quantity'
//             }
//         }
//     }
// ]
const pipeline = [
    {
        $addFields:{
            userObjectId:{
                $toObjectId:'$userId'
            }
        }
    },
    {
        $lookup:{
            from:'user',
            localField: 'userObjectId',
            foreignField: '_id',
            as:'user'
        }
    },
    {
        $unwind:'$user'
    },
    {
        $lookup:{
            from: 'trains',
            localField: 'trainId',
            foreignFiled: '_id',
            as: 'train'
        }
    },
    {
$unwide:{

}
    },
    {
        $addFeilds:{
            trainObjectId:{
                $toString:'$trainId'
            }
        }
    },
    {
        $project:{
            
        }
    }
    // {

    //     $addField:{
    //         userObjectId: {
    //             $toObjectId:'$userId'
    //         }
    //     }
    // }
    // {
    //     $lookup:{
    //         from:'user',
    //         localField:'userId',
    //         foreignField:'_id',
    //         as:'user'
    //     }
    // }
]
    const result = await bookingsCollection.aggregate(pipeline).toArray()
// const result = await bookingsCollection.find({quantity: 1}).toArray()
res.send(result)
})
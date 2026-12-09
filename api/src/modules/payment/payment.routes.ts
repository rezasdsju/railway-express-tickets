import { Router } from "express";
import SSLCommerzPayment from "sslcommerz-lts";
import paymentController from "./payment.controller.ts";
import 'dotenv/config'

export const paymentRouter = Router()
paymentRouter.get('/', paymentController.getAllPayments)

paymentRouter.post('/init', (req, res) => {
    // The client currently sends the booking id. Later this body will be used
    // to load the booking, calculate the amount, and persist the payment.
    console.log('payment init body:', req.body)
    const data = {
        total_amount: 100,
        currency: 'BDT',
        tran_id: 'REF123', // use unique tran_id for each api call
        // SSLCommerz POSTs the browser back to these URLs. They go through the
        // return handler, which redirects to the result pages.
        success_url: 'http://localhost:3000/payment/return?outcome=success',
        fail_url: 'http://localhost:3000/payment/return?outcome=failure',
        cancel_url: 'http://localhost:3000/payment/return?outcome=cancel',
        ipn_url: 'http://localhost:5000/api/v1/payments/sslcommerz/ipn',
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

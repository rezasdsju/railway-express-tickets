import { paymentsCollection } from "./payment.model.ts"

const loadAllPayments = async () => {
    const cursor = paymentsCollection.find({})
    const result = await cursor.toArray()
    return result
}

// Newest provider-success record. Used by read-only support lookups.
const findLatestSucceededPayment = () =>
    paymentsCollection
        .find({ status: "SUCCEEDED" })
        .sort({ receivedAt: -1, createdAt: -1 })
        .limit(1)
        .next()

export default {
    loadAllPayments,
    findLatestSucceededPayment,
}

import status from "http-status"
import config from "../../config/env"
import { prisma } from "../../lib/prisma"
import { stripe } from "../../lib/stripe"
import { handleChangeSubscription, handleCheckoutCompleted } from "./subscription.utils"

const createCheckoutSessionDB = async (userId: string) => {

    const transactionResult = await prisma.$transaction(async (tx) => {
        const user = await tx.user.findFirstOrThrow({
            where: {
                id: userId
            },
            include: {
                subscription: true
            }
        })
        //old subscriber
        let stripeCustomerId = user.subscription?.stripeCustomerId
        // new susbcriber
        if (!stripeCustomerId) {
            const customer = await stripe.customers.create({
                email: user.email,
                name: user.name,
                metadata: { userId: user.id }

            })
            stripeCustomerId = customer.id
        }

        const session = await stripe.checkout.sessions.create({
            line_items: [
                {
                    price: config.stripe_product_id,
                    quantity: 1
                }
            ],
            mode: "subscription",
            customer: stripeCustomerId,
            payment_method_types: ["card"],
            success_url: `${config.app_url}/premium?success=true`,
            cancel_url: `${config.app_url}/payment?success=false`,
            metadata: { userId: user.id }
        })

        return session.url





    })

    return {
        paymentUrl: transactionResult
    }
}


const handleWebhookDB = async (payload: Buffer, signature: string) => {
    const endpointSecret = config.stripe_webhook_secret
    const event = stripe.webhooks.constructEvent(
        payload,
        signature,
        endpointSecret
    );

    //handle the event
    switch (event.type) {
        case 'checkout.session.completed':
            await handleCheckoutCompleted(event.data.object)

            break;
        case 'customer.subscription.updated':
            await handleChangeSubscription(event.data.object)
            break;
        case 'customer.subscription.deleted':
            await handleChangeSubscription(event.data.object)
            break
        default:
            // Unexpected event type
            console.log(`No event Matched. Unhandled event type ${event.type}.`);
            break
    }

}

const getSubscripitonStatus = async (userId: string) => {
    const isSubscriptionExist = await prisma.subscripiton.findUniqueOrThrow({
        where: {
            userId
        }
    })


    const isActive = isSubscriptionExist.status === "ACTIVE" && isSubscriptionExist.currentPeriodEnd && new Date(isSubscriptionExist.currentPeriodEnd) > new Date()

    return {
        status: isSubscriptionExist.status,
        isSubscribed : isActive,
        currentPeriodEnd: isSubscriptionExist.currentPeriodEnd
    }
}



export const subscriptionService = {
    createCheckoutSessionDB,
    handleWebhookDB,
    getSubscripitonStatus
}
import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { subscriptionService } from "./subscription.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status"

const createCheckoutSession = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id
    const result = await subscriptionService.createCheckoutSessionDB(userId)

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Checkout completed successfully",
        data: result
    })

})

const handleWebhook = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const event = req.body as Buffer
    const signature = req.headers['stripe-signature']!
    console.log(event, signature)
    await subscriptionService.handleWebhookDB(event, signature as string)


    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Webhook triggerd successfully",
        data: null
    })

})


const getSubscripitonStatus = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const userId = req.user!.id 
    const result = await subscriptionService.getSubscripitonStatus(userId)

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Subscription status retrieved successfully.",
        data: result
    })

})


export const subscriptionController = {
    createCheckoutSession,
    handleWebhook,
    getSubscripitonStatus
}
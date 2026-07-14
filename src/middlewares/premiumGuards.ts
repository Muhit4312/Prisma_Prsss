import { NextFunction, Request, Response } from "express"
import { catchAsync } from "../utils/catchAsync"
import { prisma } from "../lib/prisma"
import { SubscripitonStatus } from "../../generated/prisma/enums"

export const subscriptionGuards = () => {

    return catchAsync(async(req: Request,res: Response, next: NextFunction) => {
        const userId = req.user!.id
        const subscription = await prisma.subscripiton.findUnique({
            where: {
                userId
            }
        })

        if(!subscription){
            throw new Error("Please subscribe to get access to premium contents")
        }

        if(subscription?.status !== SubscripitonStatus.ACTIVE){
            throw new Error("Please subscribe again to get access to the Primium Contents.")
        }

        next()
    })

}
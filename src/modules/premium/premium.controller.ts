import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status";
import { premiumServices } from "./premium.service";

const getPrimiumContents = catchAsync(async(req: Request,res: Response,next:NextFunction) => {

    const result = await premiumServices.getPremiumContents()

    sendResponse(res,{
        success: true,
        statusCode: httpStatus.OK,
        message: "Premium contents retrieved successfully.",
        data: result
    })

})


export const premiumController = {
    getPrimiumContents,
}
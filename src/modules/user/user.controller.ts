import { NextFunction, Request, Response } from "express"
import httpStatus from "http-status"
import { userService } from "./user.service"
import { catchAsync } from "../../utils/catchAsync"
import { sendResponse } from "../../utils/sendResponse"
import { verify } from "node:crypto"
import { jwtUtils } from "../../utils/jwt"
import config from "../../config/env"

// const registerUser = async (req: Request, res: Response) => {

//     try {
//         const payload = req.body

//         const user = await userService.registerUserIntoDB(payload)



//         res.status(httpStatus.CREATED).json({
//             success: true,
//             statusCode: httpStatus.CREATED,
//             message: "User registerd successfully!",
//             data: {
//                 user
//             }
//         })

//     } catch (error) {
//         console.log(error)

//          res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
//             success: false,
//             statusCode: httpStatus.INTERNAL_SERVER_ERROR,
//             message: "Failed to register user.",
//             error : (error as Error).message

//         })

//     }


// }



const registerUser = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const payload = req.body

    const user = await userService.registerUserIntoDB(payload)

    // res.status(httpStatus.CREATED).json({
    //         success: true,
    //         statusCode: httpStatus.CREATED,
    //         message: "User registerd successfully!",
    //         data: {
    //             user
    //         }
    //     })

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.CREATED,
        message: "User registerd successfully!",
        data: {
            user
        }
    })

})


const getMyProfile = catchAsync(async( req: Request, res: Response, next: NextFunction) => {
   
    const user = await userService.getMyProfileFromDB(req.user.id)
    console.log(user)

    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Retrive profile successfully!",
        data: {
            user
        }
    })
    

})

const upadateMyProfile = catchAsync(async(req: Request, res: Response, next: NextFunction) =>{
    
    const userId = req.user?.id as string

    const payload = req.body

    const updatedProfile = await userService.updateMyProfileInDB(userId,payload)
    
    sendResponse(res,{
        success: true,
        statusCode: httpStatus.OK,
        message: "User profile updated successfully",
        data: {updatedProfile}
    })
    
})


export const userController = {
    registerUser,
    getMyProfile,
    upadateMyProfile
}
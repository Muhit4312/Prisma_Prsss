import bcrypt from "bcryptjs"
import { prisma } from "../../lib/prisma"
import { ILoginUser } from "./auth.interface"
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import config from "../../config/env"
import { jwtUtils } from "../../utils/jwt";

const loginUserInDB = async (payload: ILoginUser) => {

    const { email, password } = payload

    const user = await prisma.user.findUniqueOrThrow({
        where: {
            email
        }
    })

    if (user.activeStatus === "BLOCKED") {
        throw new Error("Your account has been blocked. Please contact support.")
    }

    const isValidPass = await bcrypt.compare(password, user.password)


    if (!isValidPass) {
        throw new Error("Invalid credentials")
    }

    const jwtPayload = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role

    }

    // const accessToken = jwt.sign(jwtPayload, config.jwt_access_secret, { expiresIn: config.jwt_access_expairs_in } as SignOptions)

    const accessToken = jwtUtils.createToken(jwtPayload, config.jwt_access_secret, config.jwt_access_expairs_in as SignOptions)

    // const refreshToken = jwt.sign(jwtPayload, config.jwt_refress_secret, { expiresIn: config.jwt_refresh_expairs_in } as SignOptions)

    const refreshToken = jwtUtils.createToken(jwtPayload, config.jwt_refress_secret, config.jwt_refresh_expairs_in as SignOptions)


    return { accessToken, refreshToken }




}

const refreshToken = async (refreshToken: string) => {

    const verifiedRefreshToken = jwtUtils.verifyToken(refreshToken, config.jwt_refress_secret)

    if(!verifiedRefreshToken){
        throw new Error("Invalid refresh token")
    }

    const {id, email} = verifiedRefreshToken as JwtPayload

    const user = await prisma.user.findUniqueOrThrow({
        where: {
            id,
            email
        }
    })


    if(user.activeStatus === "BLOCKED"){
        throw new Error("Your account has been blocked. Please contact support.")
    }

    const jwtPayload = {
        id,
        name : user.name,
        email: user.email,
        role: user.role
    }

    const accessToken = jwtUtils.createToken(jwtPayload,config.jwt_refress_secret, config.jwt_refresh_expairs_in as SignOptions)

    return {accessToken}



}


export const authService = {
    loginUserInDB,
    refreshToken


}
import { JwtPayload, SignOptions } from "jsonwebtoken";
import jwt from "jsonwebtoken"

const createToken = (payload: JwtPayload, secret: string, expiresIn: SignOptions) => {

    const token = jwt.sign(payload, secret, { expiresIn } as SignOptions)

    return token
}

const verifyToken = (token: string, secret: string) => {
    try {
        const decoded = jwt.verify(token, secret)

        return decoded
    } catch (error) {
        console.log("Token varificatin failed:", error)
        throw new Error("Invalid Token")
    }
}


export const jwtUtils = {
    createToken,
    verifyToken
}
import { Router } from "express"
import { userController } from "./user.controller"

import { Role } from "../../../generated/prisma/enums"
import { verifyAuth } from "../../middlewares/verifyTokenRoleAuth"



const router = Router()


router.post("/register", userController.registerUser)
router.get("/me",verifyAuth(Role.USER, Role.ADMIN), userController.getMyProfile)
router.put("/my-profile", verifyAuth(Role.USER,Role.ADMIN), userController.upadateMyProfile)



export const userRoutes = router
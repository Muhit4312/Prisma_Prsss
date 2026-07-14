import { Router } from "express";
import { authContoller } from "./auth.controller";

const router = Router()

router.post("/login", authContoller.loginUser)
router.post("/refresh-token", authContoller.refreshToken)

export const authRoutes = router
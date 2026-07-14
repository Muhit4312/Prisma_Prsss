import { Router } from "express";
import { subscriptionController } from "./subscription.controller";
import { verifyAuth } from "../../middlewares/verifyTokenRoleAuth";
import { Role } from "../../../generated/prisma/enums";

const router = Router()

router.post("/checkout",verifyAuth(Role.USER,Role.ADMIN,Role.AUTHOR), subscriptionController.createCheckoutSession)

router.post("/webhook", subscriptionController.handleWebhook)
router.get("/status",verifyAuth(Role.USER,Role.ADMIN,Role.AUTHOR), subscriptionController.getSubscripitonStatus)

export const subscriptionRoutes = router 
import { Router } from "express";
import { premiumController } from "./premium.controller";
import { verifyAuth } from "../../middlewares/verifyTokenRoleAuth";
import { Role } from "../../../generated/prisma/enums";
import { subscriptionGuards } from "../../middlewares/premiumguards";

const router = Router()

router.get("/",verifyAuth(Role.ADMIN,Role.AUTHOR,Role.USER),subscriptionGuards(), premiumController.getPrimiumContents)


export const premiumRoutes = router
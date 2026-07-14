import { Router } from "express";
import { commentsController } from "./comment.controller";
import { verifyAuth } from "../../middlewares/verifyTokenRoleAuth";
import { Role } from "../../../generated/prisma/enums";

const router = Router()

router.post("/",verifyAuth(Role.ADMIN, Role.AUTHOR,Role.USER),commentsController.createComment)
router.get("/author/:authorId", commentsController.getCommentByAuthorId)
router.get("/author/:commentId", commentsController.getCommentByPostId)

router.patch("/:commentId",verifyAuth(Role.ADMIN, Role.AUTHOR,Role.USER), commentsController.updateComment)


router.delete("/:commentId",verifyAuth(Role.ADMIN, Role.AUTHOR,Role.USER), commentsController.deleteComment)

router.put("/:commentId/moderate",verifyAuth(Role.ADMIN), commentsController.moderateComment)




export const commentsRoutes = router
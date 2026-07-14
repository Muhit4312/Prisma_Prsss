import { Router } from "express";
import { verifyAuth } from "../../middlewares/verifyTokenRoleAuth";
import { Role } from "../../../generated/prisma/enums";
import { postController } from "./post.controller";

const router = Router()

router.post("/", verifyAuth(Role.ADMIN, Role.USER, Role.AUTHOR), postController.createPost )

router.get("/", postController.getAllPosts)

router.get('/stats', verifyAuth(Role.ADMIN,), postController.getPostsStats)

router.get("/my-posts",verifyAuth(Role.ADMIN, Role.USER, Role.AUTHOR), postController.getMyPosts )

router.get("/:postId", postController.getPostById)

router.patch("/:postId",verifyAuth(Role.ADMIN, Role.USER, Role.AUTHOR), postController.updatePost)

router.delete("/:postId",verifyAuth(Role.ADMIN, Role.USER, Role.AUTHOR), postController.deletePost)



export const postRoutes = router
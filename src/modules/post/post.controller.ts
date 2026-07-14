import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { postService } from "./post.service";
import { sendResponse } from "../../utils/sendResponse";
import httpstatus from "http-status"
import { prisma } from "../../lib/prisma";

const createPost = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const id = req.user?.id
    const payload = req.body
    const result = await postService.createPost(payload, id)

    sendResponse(res, {
        success: true,
        statusCode: httpstatus.CREATED,
        message: "Post created successfully",
        data: result

    })
})
const getAllPosts = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const query = req.query
    const posts = await postService.getAllPosts(query)

    sendResponse(res, {
        success: true,
        statusCode: httpstatus.OK,
        message: "Posts retrieved successfully",
        data: posts

    })
})

const getPostById = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const postId = req.params.postId
    if (!postId) {
        throw new Error("Post id Required in params.")
    }

    const post = await postService.getPostById(postId as string)

    sendResponse(res, {
        success: true,
        statusCode: httpstatus.OK,
        message: "Post retrieved successfully",
        data: post

    })

})

const getPostsStats = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const result = await postService.getPostsStats()

    sendResponse(res, {
        success: true,
        statusCode: httpstatus.OK,
        message: "Post stats retrieved successfully",
        data: result

    })

})

const getMyPosts = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const authorId = req.user.id

    const result = await postService.getMyPosts(authorId)

    sendResponse(res, {
        success: true,
        statusCode: httpstatus.OK,
        message: "My Post retrieved successfully",
        data: result

    })


})



const updatePost = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const authorId = req.user?.id
    const isAdmin = req.user?.role === "ADMIN"
    const postId = req.params.postId
    const payload = req.body

    if (!postId) {
        throw new Error("Post id should be provided.")
    }

    console.log({ postId })

    const result = await postService.updatePost(postId as string, payload, authorId, isAdmin)

    sendResponse(res, {
        success: true,
        statusCode: httpstatus.OK,
        message: "Post updated successfully",
        data: result

    })

})

const deletePost = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const authorId = req.user?.id
    const isAdmin = req.user?.role === "ADMIN"
    const postId = req.params.postId

    if (!postId) {
        throw new Error("Post id should be provided.")
    }


    const result = await postService.deletePost(postId as string, authorId, isAdmin)

    sendResponse(res, {
        success: true,
        statusCode: httpstatus.OK,
        message: "Post deleted successfully",
        data: null

    })
})


export const postController = {
    createPost,
    getAllPosts,
    getPostsStats,
    getMyPosts,
    getPostById,
    deletePost,
    updatePost


}
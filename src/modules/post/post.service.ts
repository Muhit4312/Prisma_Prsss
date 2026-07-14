import { Query } from "pg"
import { CommentStatus, PostStatus } from "../../../generated/prisma/enums"
import { PostWhereInput } from "../../../generated/prisma/models"
import { prisma } from "../../lib/prisma"
import { ICreatePostPayload, IPostQuery, IUpdatePostPayload } from "./post.interface"

const createPost = (async (payload: ICreatePostPayload, userId: string) => {

    const result = await prisma.post.create({
        data: {
            ...payload,
            authorId: userId
        }
    })

    return result

})


const getAllPosts = (async (query: IPostQuery) => {

    const limit = query.limit ? Number(query.limit) : 10
    const page =  query.page ? Number(query.page) : 1
    const skip = (page-1) * limit
    const sortBy = query.sortBy ? query.sortBy : "createdAt"
    const sortOrder = query.sortOrder ? query.sortOrder : "desc"

    const tags = query.tags ? JSON.parse(query.tags as string) : []

    const andConditions : PostWhereInput[] = []

    if(query.searchTerm){
        andConditions.push({
            OR: [
                    {
                        title: {
                            contains: query.searchTerm,
                            mode: "insensitive"
                        }
                    },
                    {
                        content: {
                            contains: query.searchTerm,
                            mode: "insensitive"
                        }
                    }
                ]
        })
    }

    if(query.title){
        andConditions.push({
            title: query.title
        })
    }
    if(query.content){
        andConditions.push({
            content: query.content
        })
    }
    if(query.authorId){
        andConditions.push({
            authorId: query.authorId
        })
    }
    
    if(query.tags){
        andConditions.push({
            tags: {
                hasSome: tags
            }
        })
    }

    if(query.status){
        andConditions.push({
            status: query.status
        })
    }
    
    andConditions.push({
        isPremium: false
    })


    const posts = await prisma.post.findMany({
        // where: {
        //     AND: [
        //         query.searchTerm ? {OR: [
        //             {
        //                 title: {
        //                     contains: query.searchTerm,
        //                     mode: "insensitive"
        //                 }
        //             },
        //             {
        //                 content: {
        //                     contains: query.searchTerm,
        //                     mode: "insensitive"
        //                 }
        //             }
        //         ]} : {},
        //         //title filtering
        //         query.title ? {title: query.title} : {},
        //         // content filtering
        //         query.content ? {content: query.content} : {}

        //     ]
        // },

        where: {
            AND: andConditions
        },


        take: limit,
        skip: skip,

        orderBy: {
            [sortBy]: sortOrder
        },
        
        include: {
            author: {
                omit: {
                    password: true
                }
            },
            comments: true
        }
    })
    return posts
})

const getPostById = (async (postId: string) => {

    // const updatePost = await prisma.post.update({
    //     where: {
    //         id: postId
    //     },
    //     data: {
    //         views: {
    //             increment: 1
    //         }
    //     }
    // })


    // const post = await prisma.post.findUniqueOrThrow({
    //     where: {
    //         id: postId
    //     },
    //     include: {
    //         author: {
    //             omit: {
    //                 password: true
    //             }
    //         },
    //         comments: {
    //             where: {
    //                 status: CommentStatus.APPROVED
    //             },
    //             orderBy: {
    //                 createdAT: "desc"
    //             }
    //         },
    //         _count: {
    //             select: {
    //                 comments: true
    //             }
    //         }
    //     },

    // })


    const transactionResult = prisma.$transaction(
        async (tx) => {
            await tx.post.update({
                where: {
                    id: postId
                },
                data: {
                    views: {
                        increment: 1
                    }
                }
            });


            const post = await tx.post.findUniqueOrThrow({
                where: {
                    id: postId,
                    isPremium: false
                },
                include: {
                    author: {
                        omit: {
                            password: true
                        }
                    },
                    comments: {
                        where: {
                            status: CommentStatus.APPROVED
                        },
                        orderBy: {
                            createdAT: "desc"
                        }
                    },
                    _count: {
                        select: {
                            comments: true
                        }
                    }
                }
            });

            return post

        }
    )

    return transactionResult

})

const getPostsStats = (async () => {

    const transactionResult = await prisma.$transaction(async (tx) => {
        // const totalPost = await tx.post.count();
        // const totalPulishedPost = await tx.post.count({
        //     where: {
        //         status: PostStatus.PUBLISHED
        //     }
        // });
        // const totalDraftPost = await tx.post.count({
        //     where: {
        //         status: PostStatus.DRAFT
        //     }
        // });
        // const totalArchivedPost = await tx.post.count({
        //     where: {
        //         status: PostStatus.ARCHIVED
        //     }
        // });

        // const totalComments = await tx.comment.count()
        // const totalApprovedComments = await tx.comment.count({
        //     where: {
        //         status: CommentStatus.APPROVED
        //     }
        // });
        // const totalRejectComments = await tx.comment.count({
        //     where: {
        //         status: CommentStatus.REJECT
        //     }
        // });

        // const totalViewsAggregate = await tx.post.aggregate({
        //     _sum: {

        //         views: true
        //     }
        // })

        // const totalViews = totalViewsAggregate._sum.views

        // return {
        //     totalPost,
        //     totalArchivedPost,
        //     totalPulishedPost,
        //     totalDraftPost,
        //     totalComments,
        //     totalApprovedComments,
        //     totalRejectComments,
        //     totalViews

        // }

        const [
            totalPost,
            totalArchivedPost,
            totalPulishedPost,
            totalDraftPost,
            totalComments,
            totalApprovedComments,
            totalRejectComments,
            totalViewsAggregate
        ] = await Promise.all([
            await tx.post.count(),

            await tx.post.count({
                where: {
                    status: PostStatus.PUBLISHED
                }
            }),

            await tx.post.count({
                where: {
                    status: PostStatus.DRAFT
                }
            }),

            await tx.post.count({
                where: {
                    status: PostStatus.ARCHIVED
                }
            }),

            await tx.comment.count(),

            await tx.comment.count({
                where: {
                    status: CommentStatus.APPROVED
                }
            }),

            await tx.comment.count({
                where: {
                    status: CommentStatus.REJECT
                }
            }),

            await tx.post.aggregate({
                _sum: {

                    views: true
                }
            })

        ])

        return {
            totalPost,
            totalArchivedPost,
            totalPulishedPost,
            totalDraftPost,
            totalComments,
            totalApprovedComments,
            totalRejectComments,
            totalPostViwes : totalViewsAggregate._sum.views
        }

    });

    return transactionResult



})

const getMyPosts = (async (authorId: string) => {

    const myPost = await prisma.post.findMany({
        where: {
            authorId
        },
        orderBy: {
            createdAt: "desc"
        },
        include: {
            comments: true,
            author: {
                omit: {
                    password: true
                }
            },
            _count: {
                select: {
                    comments: true
                }
            }
        }
    })

    return myPost
})



const updatePost = (async (postId: string, payload: IUpdatePostPayload, authorId: string, isAdmin: boolean) => {
    const post = await prisma.post.findUniqueOrThrow({
        where: {
            id: postId
        }
    })


    if (!isAdmin && post.authorId !== authorId) {
        throw new Error("You are not owner of this post.")
    }


    const updatedPost = await prisma.post.update({
        where: {
            id: postId
        },
        data: payload,
        include: {
            author: {
                omit: {
                    password: true
                }
            },
            comments: true
        }

    })

    return updatedPost
})

const deletePost = (async (postId: string, authorId: string, isAdmin: boolean) => {
    const post = await prisma.post.findUniqueOrThrow({
        where: {
            id: postId
        }
    })

    if (!isAdmin && post.authorId !== authorId) {
        throw new Error("You are not owner of this post.")
    }

    await prisma.post.delete({
        where: {
            id: postId
        }
    })



})


export const postService = {
    createPost,
    getAllPosts,
    getPostsStats,
    getMyPosts,
    getPostById,
    deletePost,
    updatePost


}
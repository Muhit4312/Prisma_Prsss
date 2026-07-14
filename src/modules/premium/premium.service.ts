import { prisma } from "../../lib/prisma"

const getPremiumContents = async () => {
    const posts = await prisma.post.findMany({
        where:{
            isPremium: true
        }
    })

    return posts
}

export const premiumServices = {
    getPremiumContents,

}
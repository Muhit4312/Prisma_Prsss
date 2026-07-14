import app from "./app";
import config from "./config/env";
import { prisma } from "./lib/prisma";

const PORT = config.port

const main = async () => {
    try {

        await prisma.$connect()
        console.log("Database Connected!")
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Error starting the server:", error)
        await prisma.$disconnect();
        process.exit(1)
    }
}

main()
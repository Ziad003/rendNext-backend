
import app from "./app.js";
import config from "./config/index.js";
import { prisma } from "./lib/prisma.js";


const PORT = config.port;

const main = async () => {
    try {
        await prisma.$connect();

        console.log("Connected to the database successfully.");

        const server = app.listen(PORT, () => {
            console.log(`RentNest server running on port ${PORT}`);
        });

        const gracefulShutdown = async () => {
            console.log("Shutting down server...");

            server.close(async () => {
                await prisma.$disconnect();

                console.log("Database disconnected.");
                process.exit(0);
            });
        };

        process.on("SIGINT", gracefulShutdown);
        process.on("SIGTERM", gracefulShutdown);

    } catch (error) {
        console.error("Error starting server:", error);

        await prisma.$disconnect().catch(console.error);

        process.exit(1);
    }
};

main();

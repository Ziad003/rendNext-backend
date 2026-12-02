
import dotenv from "dotenv";
import path from "path";

dotenv.config({
    path: path.join(process.cwd(), ".env")
});

const config = {
    connectionString: process.env.DATABASE_URL as string,
    port: process.env.PORT || 5000,

    nodeEnv: process.env.NODE_ENV || "development",

    jwt: {
        secret: process.env.JWT_ACCESS_SECRET as string,
        refreshSecret: process.env.JWT_REFRESH_SECRET as string,

        accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "1d",
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d"

    },

    frontendUrl: process.env.FRONTEND_URL as string,

    bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 12,

    stripe: {
        secretKey: process.env.STRIPE_SECRET_KEY as string,
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET as string
    }
};

export default config;

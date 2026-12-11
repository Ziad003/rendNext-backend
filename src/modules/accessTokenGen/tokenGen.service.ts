import { prisma } from "../../lib/prisma.js";
import ApiError from "../../utils/ApiError.js"
import { createAccessToken, verifyRefreshToken } from "../../utils/jwt.js";

const generateNewAccessToken = async (refreshToken: string) => {
    if (!refreshToken) {
        throw new ApiError(401, "Refresh token is missing!");
    }
    const decoded = verifyRefreshToken(refreshToken)

    const user = await prisma.user.findUnique({
        where: {
            id: decoded.userId
        }
    });

    if (!user) {
        throw new ApiError(404, "User not found!");
    }

    const JwtPayload = {
        userId: user.id,
        role: user.role
    }

    const newAccessToken = createAccessToken(JwtPayload);

    return { accessToken: newAccessToken };

}

export const AccessTokenGenService = {
    generateNewAccessToken
}
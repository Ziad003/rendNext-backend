import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma.js";
import ApiError from "../../utils/ApiError.js";
import config from "../../config/index.js";
import { createAccessToken, createRefreshToken } from "../../utils/jwt.js";

type RegisterInput = {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: "TENANT" | "LANDLORD";
}

type LoginInput = {
    email: string;
    password: string;
}

const register = async (payload: RegisterInput) => {
    const { name, email, password, phone, role } = payload;

    if (!name || !email || !password) {
        throw new ApiError(400, "Name, email and password are required!");
    }

    if (password.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters!")
    }

    const existingUser = await prisma.user.findUnique({
        where: {
            email
        }
    })

    if (existingUser) {
        throw new ApiError(409, "Email already exists!")
    }

    const hashedPassword = await bcrypt.hash(
        password,
        config.bcryptSaltRounds
    )

    const user = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword,
            phone,
            role: role || "TENANT"
        }
    })

    const userDetails = await prisma.user.findFirstOrThrow({
        where: {
            email
        },
        omit: {
            password: true
        },
        include: {
            properties: true
        }
    })

    return userDetails;

}

const login = async (payload: LoginInput) => {
    const { email, password } = payload;

    if (!email || !password) {
        throw new ApiError(400, "Email and password are required")
    }

    const user = await prisma.user.findUnique({
        where: {
            email
        }
    })

    if (!user) {
        throw new ApiError(401, "Invalid email!")
    }

    const isPasswordMatched = await bcrypt.compare(
        password,
        user.password
    )

    if (!isPasswordMatched) {
        throw new ApiError(401, "Password doesn't match")
    }

    const JwtPayload = {
        userId: user.id,
        role: user.role
    }
    
    const accessToken = createAccessToken(JwtPayload);
    const refreshToken= createRefreshToken(JwtPayload);

    const {password: _, ...userWithoutPassword}=user
    
    return{
        user:userWithoutPassword,
        accessToken,
        refreshToken
    };
};

const getme=async(userId:string)=>{
    const user=await prisma.user.findUnique({
        where:{
            id:userId
        },
        omit:{
            password:true
        }
    })

    if(!user){
        throw new ApiError(400,"User not found!")
    }

    return user;
}


export const AuthService = {
    register,
    login,
    getme
}

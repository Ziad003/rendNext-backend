import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import config from "../config/index.js";

interface ITokenPayload {
  userId: string;
  role: "TENANT" | "LANDLORD" | "ADMIN";
}

export const createAccessToken = (payload: ITokenPayload) => {
  return jwt.sign(
    payload,
    config.jwt.secret,
    {
      expiresIn: config.jwt.accessExpiresIn as SignOptions["expiresIn"]
    }
  );
};

export const createRefreshToken = (payload: ITokenPayload) => {
  return jwt.sign(
    payload,
    config.jwt.refreshSecret,
    {
      expiresIn: config.jwt.refreshExpiresIn as SignOptions["expiresIn"]
    }
  );
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(
    token,
    config.jwt.secret
  ) as JwtPayload & ITokenPayload;
};

export const verifyRefreshToken = (token: string) => {
  return jwt.verify(
    token,
    config.jwt.refreshSecret
  ) as JwtPayload & ITokenPayload;
};
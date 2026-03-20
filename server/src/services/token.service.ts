import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { JwtPayload } from "../modules/auth/auth.types.js";

const signOptions: SignOptions = {
  expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"]
};

export const signToken = (payload: JwtPayload) =>
  jwt.sign(payload, env.JWT_SECRET, signOptions);

export const verifyToken = (token: string) =>
  jwt.verify(token, env.JWT_SECRET) as JwtPayload;

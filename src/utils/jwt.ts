import jwt from "jsonwebtoken";
import envVerse from "../config/env";

const createToken = (payload: object) => {
  return jwt.sign(payload, envVerse.JWT_SECRET, {
    expiresIn: envVerse.JWT_EXPIRES_IN,
  });
};

const verifyToken = (token: string) => {
  return jwt.verify(token, envVerse.JWT_SECRET);
};

export { createToken, verifyToken };
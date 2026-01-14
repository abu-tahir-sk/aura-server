import { Request, Response, NextFunction } from "express";
import ApiError from "../utils/apiError";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  if (err.name === "CastError") {
    const message = `Invalid ${err.path}: ${err.value}.`;
    error = new ApiError(400, message);
  }

  if (err.code === 11000) {
    const message = `Duplicate field value entered: ${Object.keys(
      err.keyValue
    )}. Please use another value.`;
    error = new ApiError(400, message);
  }

  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((el: any) => el.message);
    const message = `Invalid input data. ${errors.join(". ")}`;
    error = new ApiError(400, message);
  }

  if (err.name === "JsonWebTokenError") {
    error = new ApiError(401, "Invalid token. Please log in again!");
  }

  if (err.name === "TokenExpiredError") {
    error = new ApiError(401, "Your token has expired! Please log in again.");
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
  });
};

export default globalErrorHandler;
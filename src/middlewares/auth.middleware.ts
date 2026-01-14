import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import ApiError from "../utils/apiError";
import catchAsync from "../utils/catchAsync";
import User, { IUser } from "../models/user.model";


const auth = (...allowedRoles: IUser["role"][]) =>
  catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(new ApiError(401, "Please log in to get access."));
    }

    const decoded = verifyToken(token) as { id: string; role: IUser['role']; iat: number; exp: number };

    const currentUser = await User.findById(decoded.id).select("-password -__v");

    if (!currentUser) {
      return next(
        new ApiError(401, "The user belonging to this token no longer exists.")
      );
    }
    
    if (currentUser.isBlocked) {
      return next(new ApiError(403, "Your account has been blocked."));
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
      return next(
        new ApiError(403, "You do not have permission to perform this action.")
      );
    }

    req.user = currentUser.toObject();
    next();
  });

export default auth;
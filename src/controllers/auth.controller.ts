import { Request, Response, NextFunction } from "express";
import User, { IUser } from "../models/user.model";
import ApiError from "../utils/apiError";
import catchAsync from "../utils/catchAsync";
import { createToken } from "../utils/jwt";

const createSendToken = (user: IUser, statusCode: number, res: Response) => {
  const token = createToken({ id: user._id, role: user.role });
  const userObject = user.toJSON();

  res.status(statusCode).json({
    success: true,
    data: {
      user: userObject,
      accessToken: token,
    },
  });
};

const signup = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password } = req.body;
    const newUser = await User.create({ name, email, password, role: "USER" });

    createSendToken(newUser, 201, res);
  }
);

const login = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ApiError(400, "Please provide email and password."));
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return next(new ApiError(401, "Incorrect email or password"));
    }
    
    if (user.isBlocked) {
      return next(new ApiError(403, "Your account has been blocked."));
    }

    createSendToken(user, 200, res);
  }
);

const getMe = catchAsync(async (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
});

export { signup, login, getMe };
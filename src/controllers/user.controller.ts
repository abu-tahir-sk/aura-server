import { Request, Response, NextFunction } from "express";
import User, { IUser } from "../models/user.model";
import ApiError from "../utils/apiError";
import catchAsync from "../utils/catchAsync";

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const users = await User.find().select("-password -__v");
  res.status(200).json({
    success: true,
    results: users.length,
    data: users,
  });
});

const getOneUser = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findById(req.params.id).select("-password -__v");
    if (!user) {
      return next(new ApiError(404, "No user found with that ID"));
    }
    res.status(200).json({
      success: true,
      data: user,
    });
  }
);

const updateUser = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role },
      { new: true, runValidators: true }
    ).select("-password -__v");

    if (!user) {
      return next(new ApiError(404, "No user found with that ID"));
    }
    res.status(200).json({
      success: true,
      data: user,
    });
  }
);

const deleteUser = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return next(new ApiError(404, "No user found with that ID"));
    }
    res.status(204).json({
      success: true,
      data: null,
    });
  }
);

const blockUser = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: true },
      { new: true }
    ).select("-password -__v");

    if (!user) {
      return next(new ApiError(404, "No user found with that ID"));
    }

    res.status(200).json({
      success: true,
      message: `User ${user.email} has been blocked.`,
      data: user,
    });
  }
);

const unblockUser = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: false },
      { new: true }
    ).select("-password -__v");

    if (!user) {
      return next(new ApiError(404, "No user found with that ID"));
    }

    res.status(200).json({
      success: true,
      message: `User ${user.email} has been unblocked.`,
      data: user,
    });
  }
);

export {
  getAllUsers,
  getOneUser,
  updateUser,
  deleteUser,
  blockUser,
  unblockUser,
};
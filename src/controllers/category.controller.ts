import { Request, Response, NextFunction } from "express";
import Category from "../models/category.model";
import ApiError from "../utils/apiError";
import catchAsync from "../utils/catchAsync";
import fs from "fs";
import path from "path";

const deleteFileIfPresent = (imageFileName?: string) => {
  if (imageFileName) {
    // FIX: Use process.cwd() for robust path resolution for deletion.
    const fullPath = path.join(
      process.cwd(),
      "public",
      "uploads",
      imageFileName
    );
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }
};

const createCategory = catchAsync(async (req: Request, res: Response) => {
  const { name, image } = req.body;
  const newCategory = await Category.create({ name, image });

  res.status(201).json({
    success: true,
    data: newCategory,
  });
});

const getAllCategories = catchAsync(async (req: Request, res: Response) => {
  const categories = await Category.find().sort("name");

  res.status(200).json({
    success: true,
    results: categories.length,
    data: categories,
  });
});

const getCategory = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return next(new ApiError(404, "No category found with that ID"));
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  }
);

const updateCategory = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const oldCategory = await Category.findById(req.params.id);

    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!category) {
      return next(new ApiError(404, "No category found with that ID"));
    }

    if (oldCategory?.image && oldCategory.image !== category.image) {
      deleteFileIfPresent(oldCategory.image);
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  }
);

const deleteCategory = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const category = await Category.findByIdAndDelete(req.params.id);

    if (!category) {
      return next(new ApiError(404, "No category found with that ID"));
    }

    deleteFileIfPresent(category.image);

    res.status(204).json({
      success: true,
      data: null,
    });
  }
);

export {
  createCategory,
  getAllCategories,
  getCategory,
  updateCategory,
  deleteCategory,
};

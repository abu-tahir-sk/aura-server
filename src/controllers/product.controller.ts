import { Request, Response, NextFunction } from "express";
import Product, { IProduct } from "../models/product.model";
import ApiError from "../utils/apiError";
import catchAsync from "../utils/catchAsync";
import ApiFeatures from "../utils/apiFeatures";
import { FilterQuery, Types } from "mongoose"; // 1. Types ইম্পোর্ট করুন
import fs from "fs";
import path from "path";

// ... (deleteFileIfPresent এবং deleteMultipleFiles ফাংশন আগের মতোই থাকবে) ...
const deleteFileIfPresent = (imageFileName?: string) => {
  if (imageFileName) {
    const fullPath = path.join(process.cwd(), 'public', 'uploads', imageFileName);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }
};

const deleteMultipleFiles = (fileNames: string[] = []) => {
    fileNames.forEach(deleteFileIfPresent);
};

const createProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    // ... (createProduct কোড অপরিবর্তিত থাকবে) ...
    const createdBy = req.user?._id;
    if (!createdBy) return next(new ApiError(401, "Admin user not found."));

    const newImages = (req.body.newImages || []) as string[];
    let attributes = [];
    if (req.body.attributes) {
        try { attributes = JSON.parse(req.body.attributes); } 
        catch (e) { return next(new ApiError(400, "Invalid JSON attributes.")); }
    }

    const newProduct = await Product.create({
      ...req.body,
      images: newImages,
      attributes: attributes,
      createdBy,
    });
    res.status(201).json({ success: true, data: newProduct });
  }
);

const getAllProducts = catchAsync(
  async (req: Request, res: Response) => {
     // ... (getAllProducts কোড অপরিবর্তিত থাকবে) ...
    let query = Product.find({ isAvailable: true } as FilterQuery<IProduct>).populate({ path: "category", select: "name slug" });
    const features = new ApiFeatures(query, req.query).filter().sort().limitFields().paginate();
    const products = await features.query;
    const totalCountQuery = new ApiFeatures(Product.find({ isAvailable: true } as FilterQuery<IProduct>), req.query).filter().query;
    const totalProducts = await totalCountQuery.countDocuments();
    
    res.status(200).json({ success: true, results: products.length, total: totalProducts, page: Number(req.query.page) || 1, limit: Number(req.query.limit) || 10, data: products });
  }
);

// 2. FIX: getProduct ফাংশনটি আপডেট করুন
const getProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const idOrSlug = req.params.id;
    let query = {};

    // চেক করি এটি ভ্যালিড MongoDB ID কিনা
    if (Types.ObjectId.isValid(idOrSlug)) {
      query = { _id: idOrSlug };
    } else {
      // আইডি না হলে Slug হিসেবে খুঁজি
      query = { slug: idOrSlug };
    }

    // findById এর বদলে findOne ব্যবহার করছি যাতে ডায়নামিক কুয়েরি কাজ করে
    const product = await Product.findOne(query)
      .populate({
        path: "category",
        select: "name slug",
      })
      .populate({
        path: "createdBy",
        select: "name email",
      })
      .select("-__v");

    if (!product) {
      return next(new ApiError(404, "No product found with that ID or Slug"));
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  }
);

// ... (updateProduct এবং deleteProduct অপরিবর্তিত থাকবে) ...
const updateProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
      // ... আগের কোড ...
      const oldProduct = await Product.findById(req.params.id);
      if (!oldProduct) return next(new ApiError(404, "No product found with that ID"));
      
      const newImages = (req.body.newImages || []) as string[]; 
      const keptImages = req.body.oldImages ? (req.body.oldImages as string).split(',') : [];
      const finalImages = [...keptImages, ...newImages].filter(Boolean);
      const imagesToDelete = oldProduct.images.filter(img => !finalImages.includes(img));
      deleteMultipleFiles(imagesToDelete);

      let attributes = oldProduct.attributes;
      if (req.body.attributes) {
          try { attributes = JSON.parse(req.body.attributes); } catch (e) { return next(new ApiError(400, "Invalid JSON format.")); }
      } else if (req.body.attributes === '') { attributes = []; }

      const updateData = { ...req.body, images: finalImages, attributes: attributes };
      delete updateData.oldImages;
      delete updateData.newImages;

      const product = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true }).select("-__v");
      if (!product) return next(new ApiError(404, "No product found"));
      res.status(200).json({ success: true, data: product });
  }
);

const deleteProduct = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return next(new ApiError(404, "No product found with that ID"));
    deleteMultipleFiles(product.images);
    res.status(204).json({ success: true, data: null });
  }
);

export {
  createProduct,
  getAllProducts,
  getProduct,
  updateProduct,
  deleteProduct,
};
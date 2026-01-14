import { Router } from "express";
import {
  createCategory,
  getAllCategories,
  getCategory,
  updateCategory,
  deleteCategory,
}
from "../../controllers/category.controller";
import auth from "../../middlewares/auth.middleware";
import { uploadCategoryPhoto, handleUploadedFilePath } from "../../middlewares/upload.middleware";

const router = Router();

// Public routes (Read operations)
router.route("/").get(getAllCategories);
router.route("/:id").get(getCategory);

// Admin routes (Create, Update, Delete operations)
router.use(auth("ADMIN"));

router.route("/").post(uploadCategoryPhoto, handleUploadedFilePath, createCategory);
router.route("/:id").patch(uploadCategoryPhoto, handleUploadedFilePath, updateCategory).delete(deleteCategory);

export default router;
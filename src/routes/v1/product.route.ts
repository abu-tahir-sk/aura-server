import { Router } from "express";
import {
  createProduct,
  getAllProducts,
  getProduct,
  updateProduct,
  deleteProduct,
} from "../../controllers/product.controller";
import auth from "../../middlewares/auth.middleware";
import { uploadProductPhotos, handleUploadedFilePath } from "../../middlewares/upload.middleware";


const router = Router();

// Public routes (Read operations for all users/guests)
router.route("/").get(getAllProducts);
router.route("/:id").get(getProduct);

// Admin routes (Create, Update, Delete operations)
// These operations require ADMIN role
router.use(auth("ADMIN"));

router.route("/").post(uploadProductPhotos, handleUploadedFilePath, createProduct);
router.route("/:id").patch(uploadProductPhotos, handleUploadedFilePath, updateProduct).delete(deleteProduct);

export default router;
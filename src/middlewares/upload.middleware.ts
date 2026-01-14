import multer from "multer";
import ApiError from "../utils/apiError";
import path from "path";
import fs from "fs";

// Ensure upload directory exists
const uploadDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Define storage settings
const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate a unique file name: {type}-{timestamp}-{random}.{ext}
    const type = file.fieldname === 'image' ? 'category' : 'product';
    const ext = path.extname(file.originalname);
    const fileName = `${type}-${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${ext}`;
    cb(null, fileName);
  },
});

// Filter files (only accept images)
const multerFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(new ApiError(400, "Not an image! Please upload only images."));
  }
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit per file
});

// Middleware for single category photo upload (max 1 file named 'image')
export const uploadCategoryPhoto = upload.single("image");

// Middleware for multiple product photo upload (max 8 files named 'images')
export const uploadProductPhotos = upload.array("images", 8);

// Middleware to map the uploaded file path(s) to req.body
export const handleUploadedFilePath = (req: any, res: any, next: any) => {
    if (req.file) {
        // For single file upload (Category)
        req.body.image = req.file.filename;
    } else if (req.files && Array.isArray(req.files)) {
        // For multiple files upload (Product)
        req.body.newImages = req.files.map((file: Express.Multer.File) => file.filename);
    } 
    
    // Cleanup for explicit deletion logic used by frontend
    if (req.body.image === 'null') {
        req.body.image = null;
    }
    
    next();
};
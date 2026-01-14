import { Schema, model, Document, Types } from "mongoose";

// Interface for dynamic attributes
interface IAttribute {
  name: string;
  value: string;
}

// Main Product Interface
export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  category: Types.ObjectId; 
  attributes: IAttribute[]; 
  createdBy: Types.ObjectId; 
  isFeatured: boolean;
  isAvailable: boolean;
}

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, "A product must have a name"],
      unique: true,
      trim: true,
      maxlength: [100, "A product name must be less than 100 characters"],
    },
    slug: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, "A product must have a description"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "A product must have a price"],
      min: 0,
    },
    stock: {
      type: Number,
      required: [true, "A product must have a stock quantity"],
      min: 0,
    },
    images: {
      type: [String], // Array of image URLs
      default: [],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "A product must belong to a category"],
    },
    attributes: [
      {
        name: {
          type: String,
          required: [true, "Attribute name is required"],
        },
        value: {
          type: String,
          required: [true, "Attribute value is required"],
        },
        _id: false, // Prevents Mongoose from adding an unnecessary _id to sub-documents
      },
    ],
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Slug generation hook: creates a URL-friendly slug from the name
productSchema.pre("validate", function (next) {
  if (this.isModified("name") || this.isNew) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  next();
});

// Indexing for better query performance
productSchema.index({ price: 1, category: 1, slug: 1 });

const Product = model<IProduct>("Product", productSchema);

export default Product;
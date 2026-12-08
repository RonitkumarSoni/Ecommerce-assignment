import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProductVariant {
  name: string;
  options: string[];
}

export interface IProduct extends Document {
  id?: number;
  name: string;
  slug: string;
  description?: string;
  price: number;
  stock: number;
  category: string;
  subCategory?: string;
  brand?: string;
  image?: string;
  images: string[];
  variants: IProductVariant[];
  rating: number;
  numReviews: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    name: { type: String, required: true },
    options: [{ type: String, required: true }],
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    id: { type: Number, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, index: true },
    description: { type: String, default: "", trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    category: { type: String, required: true, trim: true, index: true },
    subCategory: { type: String, default: "", trim: true, index: true },
    brand: { type: String, default: "", trim: true, index: true },
    image: { type: String, default: "" },
    images: [{ type: String }],
    variants: [ProductVariantSchema],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

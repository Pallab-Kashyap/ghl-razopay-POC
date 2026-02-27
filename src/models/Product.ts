import mongoose, { Schema } from "mongoose";

export interface IProduct {
  name: string;
  slug: string; // "wa" | "sms" | "imessage"
  pricePerUnit: number; // in paise
  currency: string;
  description?: string;
  active: boolean;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    pricePerUnit: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    description: { type: String },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model<IProduct>("Product", productSchema);

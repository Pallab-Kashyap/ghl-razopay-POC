import mongoose, { Schema } from "mongoose";

export interface IBundleItem {
  product: mongoose.Types.ObjectId;
  quantity: number;
}

export interface IBundle {
  customerName: string;
  customerEmail: string;
  customerContact: string;
  items: IBundleItem[];
  totalPrice: number; // computed sum in paise
  razorpayPlanId?: string;
  razorpaySubscriptionId?: string;
  razorpayCustomerId?: string;
  status: "created" | "active" | "paused" | "cancelled";
}

const bundleItemSchema = new Schema<IBundleItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const bundleSchema = new Schema<IBundle>(
  {
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerContact: { type: String, required: true },
    items: { type: [bundleItemSchema], required: true },
    totalPrice: { type: Number, required: true },
    razorpayPlanId: { type: String },
    razorpaySubscriptionId: { type: String },
    razorpayCustomerId: { type: String },
    status: {
      type: String,
      enum: ["created", "active", "paused", "cancelled"],
      default: "created",
    },
  },
  { timestamps: true }
);

export default mongoose.model<IBundle>("Bundle", bundleSchema);

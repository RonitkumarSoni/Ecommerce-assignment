import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type RevenueType = "SALE" | "REFUND";

export interface IRevenueEntry extends Document {
  order: Types.ObjectId;
  type: RevenueType;
  amount: number; // positive for sale, negative for refund
  createdAt: Date;
  updatedAt: Date;
}

const RevenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    amount: { type: Number, required: true },
  },
  { timestamps: true }
);

RevenueEntrySchema.index({ createdAt: -1 });

export const RevenueEntry: Model<IRevenueEntry> =
  mongoose.models.RevenueEntry || mongoose.model<IRevenueEntry>("RevenueEntry", RevenueEntrySchema);

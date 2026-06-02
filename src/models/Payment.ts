import mongoose, { Document, Schema } from "mongoose";

export type PaymentStatus = "pending" | "successful" | "failed" | "refunded";

export interface IPayment extends Document {
  _id: mongoose.Types.ObjectId;
  pickup: mongoose.Types.ObjectId;
  client: mongoose.Types.ObjectId;
  psp: mongoose.Types.ObjectId;
  amount: number;
  status: PaymentStatus;
  reference: string;
  receiptNumber: string;
  localGovernment: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    pickup: { type: Schema.Types.ObjectId, ref: "Pickup", required: true },
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    psp: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "successful", "failed", "refunded"],
      default: "pending",
    },
    reference: { type: String, unique: true, required: true },
    receiptNumber: { type: String, unique: true, required: true },
    localGovernment: { type: String, required: true },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

PaymentSchema.index({ client: 1 });
PaymentSchema.index({ psp: 1 });
PaymentSchema.index({ localGovernment: 1 });

export const Payment =
  mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);

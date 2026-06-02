import mongoose, { Document, Schema } from "mongoose";

export type PickupStatus =
  | "pending"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface IPickup extends Document {
  _id: mongoose.Types.ObjectId;
  client: mongoose.Types.ObjectId;
  psp: mongoose.Types.ObjectId | null;
  localGovernment: string;
  address: string;
  scheduledDate?: Date;
  status: PickupStatus;
  notes?: string;
  wasteType: string;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PickupSchema = new Schema<IPickup>(
  {
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    psp: { type: Schema.Types.ObjectId, ref: "User", default: null },
    localGovernment: { type: String, required: true },
    address: { type: String, required: true },
    scheduledDate: { type: Date },
    status: {
      type: String,
      enum: ["pending", "accepted", "in_progress", "completed", "cancelled"],
      default: "pending",
    },
    notes: { type: String },
    wasteType: {
      type: String,
      enum: ["general", "recyclable", "hazardous", "bulky"],
      default: "general",
    },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

// Index for efficient queries
PickupSchema.index({ localGovernment: 1, status: 1 });
PickupSchema.index({ client: 1 });
PickupSchema.index({ psp: 1 });

export const Pickup =
  mongoose.models.Pickup || mongoose.model<IPickup>("Pickup", PickupSchema);

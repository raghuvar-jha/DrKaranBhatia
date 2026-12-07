import { Schema } from "mongoose";
import { ADMIN_ROLES } from "@/lib/validators";
import { defineModel } from "./define-model";

export type AdminUserDoc = {
  email: string;
  /** bcrypt. Not returned by queries unless asked for with `.select("+passwordHash")`. */
  passwordHash: string;
  name: string;
  role: (typeof ADMIN_ROLES)[number];
};

const adminUserSchema = new Schema<AdminUserDoc>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, required: true },
    role: { type: String, enum: ADMIN_ROLES, default: "staff" },
  },
  { timestamps: true },
);

export const AdminUser = defineModel("AdminUser", adminUserSchema);

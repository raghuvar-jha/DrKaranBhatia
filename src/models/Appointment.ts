import { Schema, type Types } from "mongoose";
import {
  APPOINTMENT_SLOTS,
  APPOINTMENT_SOURCES,
  APPOINTMENT_STATUSES,
  type AppointmentInput,
} from "@/lib/validators";
import { defineModel } from "./define-model";

export type AppointmentDoc = Omit<
  AppointmentInput,
  "clinic" | "service" | "preferredDate"
> & {
  clinic: Types.ObjectId;
  service: Types.ObjectId | null;
  /** Midnight UTC of the requested calendar day. */
  preferredDate: Date;
  status: (typeof APPOINTMENT_STATUSES)[number];
  /** Staff only. */
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
};

const appointmentSchema = new Schema<AppointmentDoc>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, match: /^[6-9]\d{9}$/ },
    email: String,
    age: { type: Number, min: 0, max: 120 },
    clinic: { type: Schema.Types.ObjectId, ref: "Clinic", required: true },
    service: { type: Schema.Types.ObjectId, ref: "Service", default: null },
    preferredDate: { type: Date, required: true },
    preferredSlot: { type: String, enum: APPOINTMENT_SLOTS },
    message: { type: String, maxlength: 500 },
    consent: {
      type: Boolean,
      required: true,
      validate: (value: boolean) => value === true,
    },
    status: { type: String, enum: APPOINTMENT_STATUSES, default: "new" },
    notes: String,
    source: { type: String, enum: APPOINTMENT_SOURCES, required: true },
    utm: {
      type: new Schema(
        { source: String, medium: String, campaign: String },
        { _id: false },
      ),
    },
  },
  { timestamps: true },
);

appointmentSchema.index({ status: 1, createdAt: -1 });
appointmentSchema.index({ phone: 1 });
appointmentSchema.index({ createdAt: -1 });
appointmentSchema.index({ preferredDate: 1 });

export const Appointment = defineModel("Appointment", appointmentSchema);

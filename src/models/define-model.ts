import mongoose, { type Model, type Schema } from "mongoose";

/**
 * Reuses an already compiled model. Without this, Mongoose throws an
 * OverwriteModelError when a hot reload runs the module again.
 */
export function defineModel<T>(name: string, schema: Schema<T>): Model<T> {
  const existing = mongoose.models[name] as Model<T> | undefined;
  return existing ?? mongoose.model<T>(name, schema);
}

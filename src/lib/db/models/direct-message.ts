import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** A one-to-one Companion message, between the two people of an accepted connection. */
const directMessageSchema = new Schema(
  {
    connection: { type: Schema.Types.ObjectId, ref: "CompanionConnection", required: true },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);

directMessageSchema.index({ connection: 1, createdAt: 1 });

export type DirectMessageDoc = InferSchemaType<typeof directMessageSchema>;

export const DirectMessage: Model<DirectMessageDoc> =
  models.DirectMessage || model("DirectMessage", directMessageSchema);

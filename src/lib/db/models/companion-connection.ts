import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/**
 * Two Companion members and where they stand with each other. It starts as a
 * request: `from` asks `to` for permission to chat. Nobody can message anyone
 * until the person asked says yes.
 *
 *   pending  → waiting for `to` to answer
 *   accepted → both can chat
 *   declined → `to` said no; `from` can't ask again
 *   blocked  → either side blocked the other; hidden from both for good
 *
 * There is only ever one connection per two people (`pair` is unique), so a
 * declined or blocked person can't simply send a fresh request.
 */
const connectionSchema = new Schema(
  {
    from: { type: Schema.Types.ObjectId, ref: "User", required: true },
    to: { type: Schema.Types.ObjectId, ref: "User", required: true },
    /** Both user ids, sorted and joined: the same for A→B and B→A. */
    pair: { type: String, required: true, unique: true },
    status: { type: String, enum: ["pending", "accepted", "declined", "blocked"], default: "pending" },
    /** A short hello sent with the request, so the other person knows why. */
    note: { type: String, trim: true, maxlength: 200 },
    respondedAt: Date,
    blockedBy: { type: Schema.Types.ObjectId, ref: "User" },

    // Kept here so the chat list needs no extra queries.
    lastMessage: {
      body: String,
      sender: { type: Schema.Types.ObjectId, ref: "User" },
      at: Date,
    },
    // When each side last opened the chat, for the "new message" dot.
    fromReadAt: Date,
    toReadAt: Date,
  },
  { timestamps: true },
);

connectionSchema.index({ to: 1, status: 1 });
connectionSchema.index({ from: 1, status: 1 });

export type ConnectionDoc = InferSchemaType<typeof connectionSchema>;

export const Connection: Model<ConnectionDoc> =
  models.CompanionConnection || model("CompanionConnection", connectionSchema);

/** The `pair` key for two users. */
export function pairKey(a: string, b: string) {
  return [String(a), String(b)].sort().join(":");
}

import mongoose from "mongoose";

const pathSchema = new mongoose.Schema(
  {
    fromVenue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Venue",
      required: true,
    },
    toVenue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Venue",
      required: true,
    },
    distanceMeters: { type: Number, required: true, min: 1 },
    bidirectional: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

pathSchema.index({ fromVenue: 1, toVenue: 1 }, { unique: true });

export default mongoose.model("Path", pathSchema);

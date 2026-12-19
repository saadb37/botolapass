const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    match: { type: mongoose.Schema.Types.ObjectId, ref: "Match", required: true, index: true },
    zone: { type: mongoose.Schema.Types.ObjectId, ref: "Zone", required: true, index: true },
    quantity: { type: Number, required: true, min: 1, max: 4 },
    unitPriceMAD: { type: Number, required: true, min: 0 },
    totalMAD: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "FAILED", "CANCELLED", "EXPIRED"],
      default: "PENDING",
      index: true,
    },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);

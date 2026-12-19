const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
    method: { type: String, enum: ["CTM"], default: "CTM" },
    reference: { type: String, required: true },
    agencyCode: { type: String, required: true },
    status: { type: String, enum: ["PENDING", "CONFIRMED", "FAILED"], default: "PENDING" },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);

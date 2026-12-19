const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    match: { type: mongoose.Schema.Types.ObjectId, ref: "Match", required: true, index: true },
    zone: { type: mongoose.Schema.Types.ObjectId, ref: "Zone", required: true },
    seat: { type: String, required: true },
    gate: { type: String },
    qrPayload: { type: Object },
    status: { type: String, enum: ["VALID", "USED", "CANCELLED"], default: "VALID" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ticket", ticketSchema);

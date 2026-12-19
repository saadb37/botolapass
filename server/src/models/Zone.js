const mongoose = require("mongoose");

const zoneSchema = new mongoose.Schema(
  {
    stadium: { type: mongoose.Schema.Types.ObjectId, ref: "Stadium", required: true, index: true },
    name: { type: String, required: true, trim: true }, // e.g. Nord / Sud / Centrale
    priceMAD: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 0 },
    gate: { type: String, trim: true },
  },
  { timestamps: true }
);

zoneSchema.index({ stadium: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Zone", zoneSchema);

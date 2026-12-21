const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    club: { type: mongoose.Schema.Types.ObjectId, ref: "Club", index: true }, // the home club that owns the match
    competition: { type: String, required: true, trim: true },
    homeTeam: { type: String, required: true, trim: true },
    awayTeam: { type: String, required: true, trim: true },
    kickoffAt: { type: Date, required: true, index: true },
    stadium: { type: mongoose.Schema.Types.ObjectId, ref: "Stadium", required: true },
    status: { type: String, enum: ["SCHEDULED", "OPEN", "CLOSED", "FINISHED"], default: "SCHEDULED", index: true },
    minPriceMAD: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Match", matchSchema);

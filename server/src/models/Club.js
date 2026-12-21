const mongoose = require("mongoose");

// A club owns exactly one stadium and one login (a User with role CLUB).
const clubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    short: { type: String, trim: true, uppercase: true, maxlength: 5 },
    stadium: { type: mongoose.Schema.Types.ObjectId, ref: "Stadium", required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Club", clubSchema);

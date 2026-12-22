const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    cin: { type: String, required: true, unique: true, trim: true, uppercase: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ["USER", "ADMIN", "CLUB"], default: "USER" },
    club: { type: mongoose.Schema.Types.ObjectId, ref: "Club", index: true }, // set for role CLUB
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);

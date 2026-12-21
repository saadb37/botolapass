const mongoose = require("mongoose");

const ATLAS_TIMEOUT = Number(process.env.MONGO_TIMEOUT_MS || 5000);
const LOCAL_URI = process.env.MONGO_URI_LOCAL || "mongodb://127.0.0.1:27017/botolapass";

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is missing. Set it in server/.env");
  }

  // Try the shared Atlas cluster first. Fail fast so we can fall back instead
  // of hanging for 30s when the public IP is not whitelisted.
  const isAtlas = uri.includes("mongodb+srv://") || uri.includes("mongodb.net");
  const primaryLabel = isAtlas ? "Atlas — shared database" : "primary";

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: ATLAS_TIMEOUT });
    console.log(`MongoDB connected (${primaryLabel})`);
    return;
  } catch (err) {
    console.warn(`Primary MongoDB unreachable (${err.message.split("\n")[0]}).`);
  }

  // Development fallback: local mongod, so the app still runs when the
  // public IP changes and Atlas Network Access has not been updated.
  console.warn(`Falling back to local MongoDB: ${LOCAL_URI}`);
  await mongoose.connect(LOCAL_URI, { serverSelectionTimeoutMS: ATLAS_TIMEOUT });
  console.log("MongoDB connected (local)");
};

module.exports = connectDB;

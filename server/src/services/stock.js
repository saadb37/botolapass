const Order = require("../models/Order");

const PENDING_TTL_MIN = 15;

function pendingExpiryDate() {
  return new Date(Date.now() + PENDING_TTL_MIN * 60 * 1000);
}

async function expireOldPendingOrders() {
  const now = new Date();
  await Order.updateMany(
    { status: "PENDING", expiresAt: { $lte: now } },
    { $set: { status: "EXPIRED" } }
  );
}

async function getRemainingSeats(zoneId, zoneCapacity) {
  await expireOldPendingOrders();
  const now = new Date();
  const agg = await Order.aggregate([
    {
      $match: {
        zone: zoneId,
        $or: [
          { status: "CONFIRMED" },
          { status: "PENDING", expiresAt: { $gt: now } },
        ],
      },
    },
    { $group: { _id: null, taken: { $sum: "$quantity" } } },
  ]);
  const taken = agg[0]?.taken || 0;
  return Math.max(0, zoneCapacity - taken);
}

module.exports = { PENDING_TTL_MIN, pendingExpiryDate, expireOldPendingOrders, getRemainingSeats };

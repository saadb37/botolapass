const mongoose = require("mongoose");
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

const activeOrders = (now) => ({
  $or: [{ status: "CONFIRMED" }, { status: "PENDING", expiresAt: { $gt: now } }],
});

// Seats are sold per match AND per zone: a zone belongs to a stadium, but each
// match in that stadium has its own stock.
async function getRemainingSeats(zoneId, zoneCapacity, matchId) {
  await expireOldPendingOrders();
  const agg = await Order.aggregate([
    { $match: { zone: zoneId, match: matchId, ...activeOrders(new Date()) } },
    { $group: { _id: null, taken: { $sum: "$quantity" } } },
  ]);
  const taken = agg[0]?.taken || 0;
  return Math.max(0, zoneCapacity - taken);
}

// One aggregate for many zones of ONE match: Map(String(zoneId) -> taken seats)
async function getTakenByZone(zoneIds, matchId) {
  const ids = (zoneIds || []).map((id) => new mongoose.Types.ObjectId(String(id)));
  const taken = new Map();
  if (!ids.length) return taken;
  const agg = await Order.aggregate([
    {
      $match: {
        zone: { $in: ids },
        match: new mongoose.Types.ObjectId(String(matchId)),
        ...activeOrders(new Date()),
      },
    },
    { $group: { _id: "$zone", taken: { $sum: "$quantity" } } },
  ]);
  for (const row of agg) taken.set(String(row._id), row.taken);
  return taken;
}

// One aggregate for many matches: Map("matchId:zoneId" -> taken seats)
async function getTakenByMatchZone(matchIds) {
  const ids = (matchIds || []).map((id) => new mongoose.Types.ObjectId(String(id)));
  const taken = new Map();
  if (!ids.length) return taken;
  const agg = await Order.aggregate([
    { $match: { match: { $in: ids }, ...activeOrders(new Date()) } },
    { $group: { _id: { match: "$match", zone: "$zone" }, taken: { $sum: "$quantity" } } },
  ]);
  for (const row of agg) taken.set(`${row._id.match}:${row._id.zone}`, row.taken);
  return taken;
}

module.exports = {
  PENDING_TTL_MIN,
  pendingExpiryDate,
  expireOldPendingOrders,
  getRemainingSeats,
  getTakenByZone,
  getTakenByMatchZone,
};

const mongoose = require("mongoose");
const Match = require("../models/Match");
const Stadium = require("../models/Stadium");
const Zone = require("../models/Zone");
const Order = require("../models/Order");
const Ticket = require("../models/Ticket");
const User = require("../models/User");
const cleanLogo = require("../utils/logo");
const { expireOldPendingOrders, getTakenByMatchZone } = require("../services/stock");

// Routes under /club. req.club / req.clubId are set by the clubScope middleware.

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

async function refreshMinPrice(stadiumId) {
  const zones = await Zone.find({ stadium: stadiumId }).select("priceMAD").lean();
  const min = zones.length ? Math.min(...zones.map((z) => z.priceMAD)) : 0;
  await Match.updateMany({ stadium: stadiumId }, { $set: { minPriceMAD: min } });
}

const zoneDto = (z) => ({ _id: z._id, name: z.name, priceMAD: z.priceMAD, capacity: z.capacity, gate: z.gate });

async function profile(club) {
  const [stadium, zones] = await Promise.all([
    Stadium.findById(club.stadium).lean(),
    Zone.find({ stadium: club.stadium }).sort({ name: 1 }).lean(),
  ]);
  return {
    club: { _id: club._id, name: club.name, short: club.short, logo: club.logo || null },
    stadium: stadium ? { _id: stadium._id, name: stadium.name, city: stadium.city, address: stadium.address } : null,
    zones: zones.map(zoneDto),
    capacity: zones.reduce((a, z) => a + z.capacity, 0),
  };
}

exports.profile = profile;

exports.me = async (req, res, next) => {
  try {
    res.json({ success: true, data: await profile(req.club) });
  } catch (err) {
    next(err);
  }
};

exports.setLogo = async (req, res, next) => {
  try {
    req.club.logo = cleanLogo(req.body?.logo) || undefined;
    await req.club.save();
    res.json({ success: true, data: await profile(req.club) });
  } catch (err) {
    next(err);
  }
};

exports.updateStadium = async (req, res, next) => {
  try {
    const { name, city, address } = req.body || {};
    const patch = {};
    for (const [k, v] of Object.entries({ name, city, address })) {
      if (v === undefined) continue;
      if (k !== "address" && (typeof v !== "string" || !v.trim())) throw httpError(400, `${k} is required`);
      patch[k] = String(v).trim();
    }
    await Stadium.findByIdAndUpdate(req.club.stadium, { $set: patch });
    res.json({ success: true, data: await profile(req.club) });
  } catch (err) {
    next(err);
  }
};

// ---------- zones (of the club's own stadium only) ----------
function checkNumbers(body, { partial }) {
  const out = {};
  for (const f of ["priceMAD", "capacity"]) {
    if (body[f] === undefined) {
      if (!partial) throw httpError(400, `${f} is required`);
      continue;
    }
    const n = Number(body[f]);
    if (body[f] === "" || body[f] === null || !Number.isFinite(n) || n < 0) throw httpError(400, `${f} must be a non-negative number`);
    out[f] = f === "capacity" ? Math.floor(n) : n;
  }
  return out;
}

async function ownZone(req) {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, "Zone not found");
  const zone = await Zone.findOne({ _id: req.params.id, stadium: req.club.stadium });
  if (!zone) throw httpError(404, "Zone not found");
  return zone;
}

exports.createZone = async (req, res, next) => {
  try {
    const body = req.body || {};
    if (!body.name || !String(body.name).trim()) throw httpError(400, "name is required");
    const nums = checkNumbers(body, { partial: false });
    const zone = await Zone.create({
      stadium: req.club.stadium,
      name: String(body.name).trim(),
      gate: body.gate ? String(body.gate).trim() : undefined,
      ...nums,
    });
    await refreshMinPrice(req.club.stadium);
    res.status(201).json({ success: true, data: zoneDto(zone) });
  } catch (err) {
    next(err);
  }
};

exports.updateZone = async (req, res, next) => {
  try {
    const zone = await ownZone(req);
    const body = req.body || {};
    const nums = checkNumbers(body, { partial: true });
    if (nums.capacity !== undefined) {
      await expireOldPendingOrders();
      const matchIds = await Match.find({ club: req.clubId }).distinct("_id");
      const taken = await getTakenByMatchZone(matchIds);
      let most = 0;
      for (const [k, n] of taken) if (k.endsWith(`:${zone._id}`)) most = Math.max(most, n);
      if (nums.capacity < most) throw httpError(409, `${most} seats are already sold or held in this zone`);
    }
    zone.set({ ...nums });
    if (body.name !== undefined) {
      if (!String(body.name).trim()) throw httpError(400, "name is required");
      zone.name = String(body.name).trim();
    }
    if (body.gate !== undefined) zone.gate = String(body.gate).trim();
    await zone.save();
    await refreshMinPrice(req.club.stadium);
    res.json({ success: true, data: zoneDto(zone) });
  } catch (err) {
    next(err);
  }
};

exports.deleteZone = async (req, res, next) => {
  try {
    const zone = await ownZone(req);
    if (await Order.exists({ zone: zone._id })) throw httpError(409, "Zone has orders");
    await zone.deleteOne();
    await refreshMinPrice(req.club.stadium);
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
};

// ---------- customers: supporters who ordered on this club's matches ----------
exports.customers = async (req, res, next) => {
  try {
    const matchIds = await Match.find({ club: req.clubId }).distinct("_id");
    const rows = await Order.aggregate([
      { $match: { match: { $in: matchIds } } },
      {
        $group: {
          _id: "$user",
          orders: { $sum: 1 },
          confirmed: { $sum: { $cond: [{ $eq: ["$status", "CONFIRMED"] }, 1, 0] } },
          spentMAD: { $sum: { $cond: [{ $eq: ["$status", "CONFIRMED"] }, "$totalMAD", 0] } },
          lastOrderAt: { $max: "$createdAt" },
        },
      },
    ]);
    const [users, tickets] = await Promise.all([
      User.find({ _id: { $in: rows.map((r) => r._id) } }).select("name email phone createdAt").lean(),
      Ticket.aggregate([{ $match: { match: { $in: matchIds }, status: { $ne: "CANCELLED" } } }, { $group: { _id: "$user", n: { $sum: 1 } } }]),
    ]);
    const byUser = new Map(users.map((u) => [String(u._id), u]));
    const tk = new Map(tickets.map((t) => [String(t._id), t.n]));
    const search = String(req.query.search || "").trim().toLowerCase();
    const data = rows
      .map((r) => {
        const u = byUser.get(String(r._id));
        if (!u) return null;
        return {
          _id: u._id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          ordersCount: r.orders,
          ticketsCount: tk.get(String(r._id)) || 0,
          spentMAD: r.spentMAD,
          lastOrderAt: r.lastOrderAt,
        };
      })
      .filter(Boolean)
      .filter((c) => !search || `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(search))
      .sort((a, b) => b.spentMAD - a.spentMAD);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const mongoose = require("mongoose");
const Match = require("../models/Match");
const Stadium = require("../models/Stadium");
const Zone = require("../models/Zone");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const Ticket = require("../models/Ticket");
const User = require("../models/User");
const { expireOldPendingOrders } = require("../services/stock");
const stats = require("../services/statsService");

const MATCH_STATUSES = Match.schema.path("status").enumValues;

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

function requireId(id, what) {
  if (!mongoose.isValidObjectId(id)) throw httpError(404, `${what} not found`);
}

async function refreshMinPrice(stadiumId) {
  const zones = await Zone.find({ stadium: stadiumId }).select("priceMAD").lean();
  const min = zones.length ? Math.min(...zones.map((z) => z.priceMAD)) : 0;
  await Match.updateMany({ stadium: stadiumId }, { $set: { minPriceMAD: min } });
  return min;
}

// ---------- stats ----------
exports.stats = async (req, res, next) => {
  try {
    res.json({ success: true, data: await stats.getStats() });
  } catch (err) {
    next(err);
  }
};

// ---------- matches ----------
exports.listMatches = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search && String(search).trim()) {
      const re = new RegExp(stats.escapeRegex(String(search).trim()), "i");
      filter.$or = [{ homeTeam: re }, { awayTeam: re }];
    }
    const matches = await Match.find(filter).populate("stadium", "name city").sort({ kickoffAt: -1 }).lean();
    const [sales, capBy] = await Promise.all([
      stats.getSalesByMatch(matches.map((m) => m._id)),
      stats.getCapacityByStadium([...new Set(matches.filter((m) => m.stadium).map((m) => String(m.stadium._id)))]),
    ]);
    const data = matches.map((m) => {
      const s = sales.get(String(m._id)) || { sold: 0, revenueMAD: 0 };
      const capacity = m.stadium ? capBy.get(String(m.stadium._id)) || 0 : 0;
      return {
        _id: m._id,
        competition: m.competition,
        homeTeam: m.homeTeam,
        awayTeam: m.awayTeam,
        kickoffAt: m.kickoffAt,
        status: m.status,
        stadium: m.stadium ? { _id: m.stadium._id, name: m.stadium.name, city: m.stadium.city } : null,
        sold: s.sold,
        capacity,
        fillRate: stats.pct(s.sold, capacity),
        revenueMAD: s.revenueMAD,
      };
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

function readMatchBody(body, { partial }) {
  const out = {};
  for (const f of ["competition", "homeTeam", "awayTeam"]) {
    if (body[f] !== undefined) {
      if (typeof body[f] !== "string" || !body[f].trim()) throw httpError(400, `${f} is required`);
      out[f] = body[f].trim();
    } else if (!partial) throw httpError(400, `${f} is required`);
  }
  if (body.kickoffAt !== undefined) {
    const d = new Date(body.kickoffAt);
    if (!body.kickoffAt || isNaN(d.getTime())) throw httpError(400, "kickoffAt must be a valid date");
    out.kickoffAt = d;
  } else if (!partial) throw httpError(400, "kickoffAt is required");
  if (body.stadium !== undefined) out.stadium = body.stadium;
  else if (!partial) throw httpError(400, "stadium is required");
  if (body.status !== undefined) {
    if (!MATCH_STATUSES.includes(body.status)) throw httpError(400, `status must be one of ${MATCH_STATUSES.join(", ")}`);
    out.status = body.status;
  }
  return out;
}

async function minPriceFor(stadiumId) {
  const zones = await Zone.find({ stadium: stadiumId }).select("priceMAD").lean();
  return zones.length ? Math.min(...zones.map((z) => z.priceMAD)) : 0;
}

exports.createMatch = async (req, res, next) => {
  try {
    const data = readMatchBody(req.body || {}, { partial: false });
    if (!mongoose.isValidObjectId(data.stadium) || !(await Stadium.exists({ _id: data.stadium }))) {
      throw httpError(400, "Stadium not found");
    }
    data.minPriceMAD = await minPriceFor(data.stadium);
    const match = await Match.create(data);
    res.status(201).json({ success: true, data: match });
  } catch (err) {
    next(err);
  }
};

exports.updateMatch = async (req, res, next) => {
  try {
    requireId(req.params.id, "Match");
    const match = await Match.findById(req.params.id);
    if (!match) throw httpError(404, "Match not found");
    const data = readMatchBody(req.body || {}, { partial: true });
    if (data.stadium !== undefined) {
      if (!mongoose.isValidObjectId(data.stadium) || !(await Stadium.exists({ _id: data.stadium }))) {
        throw httpError(400, "Stadium not found");
      }
    }
    match.set(data);
    if (data.stadium !== undefined) match.minPriceMAD = await minPriceFor(match.stadium);
    await match.save();
    res.json({ success: true, data: match });
  } catch (err) {
    next(err);
  }
};

exports.deleteMatch = async (req, res, next) => {
  try {
    requireId(req.params.id, "Match");
    const match = await Match.findById(req.params.id);
    if (!match) throw httpError(404, "Match not found");
    if (await Order.exists({ match: match._id })) {
      match.status = "CLOSED";
      await match.save();
      return res.json({ success: true, data: { archived: true } });
    }
    await match.deleteOne();
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
};

// ---------- stadiums ----------
exports.listStadiums = async (req, res, next) => {
  try {
    await expireOldPendingOrders();
    const [stadiums, zones, matchCounts] = await Promise.all([
      Stadium.find({}).sort({ name: 1 }).lean(),
      Zone.find({}).sort({ name: 1 }).lean(),
      Match.aggregate([{ $group: { _id: "$stadium", n: { $sum: 1 } } }]),
    ]);
    const countBy = new Map(matchCounts.map((r) => [String(r._id), r.n]));
    const zonesBy = new Map();
    for (const z of zones) {
      const item = {
        _id: z._id,
        name: z.name,
        priceMAD: z.priceMAD,
        capacity: z.capacity,
        gate: z.gate,
      };
      const k = String(z.stadium);
      if (!zonesBy.has(k)) zonesBy.set(k, []);
      zonesBy.get(k).push(item);
    }
    const data = stadiums.map((s) => {
      const zs = zonesBy.get(String(s._id)) || [];
      return {
        _id: s._id,
        name: s.name,
        city: s.city,
        address: s.address,
        zones: zs,
        capacity: zs.reduce((a, z) => a + z.capacity, 0),
        matchesCount: countBy.get(String(s._id)) || 0,
      };
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

function pick(body, fields) {
  const out = {};
  for (const f of fields) if (body[f] !== undefined) out[f] = body[f];
  return out;
}

exports.createStadium = async (req, res, next) => {
  try {
    const { name, city, address } = req.body || {};
    if (!name || !city) throw httpError(400, "name and city are required");
    const stadium = await Stadium.create({ name, city, address });
    res.status(201).json({ success: true, data: stadium });
  } catch (err) {
    next(err);
  }
};

exports.updateStadium = async (req, res, next) => {
  try {
    requireId(req.params.id, "Stadium");
    const stadium = await Stadium.findById(req.params.id);
    if (!stadium) throw httpError(404, "Stadium not found");
    stadium.set(pick(req.body || {}, ["name", "city", "address"]));
    await stadium.save();
    res.json({ success: true, data: stadium });
  } catch (err) {
    next(err);
  }
};

exports.deleteStadium = async (req, res, next) => {
  try {
    requireId(req.params.id, "Stadium");
    const stadium = await Stadium.findById(req.params.id);
    if (!stadium) throw httpError(404, "Stadium not found");
    if (await Match.exists({ stadium: stadium._id })) throw httpError(409, "Stadium has matches");
    await Zone.deleteMany({ stadium: stadium._id });
    await stadium.deleteOne();
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
};

// ---------- zones ----------
function checkZoneNumbers(body) {
  for (const f of ["priceMAD", "capacity"]) {
    if (body[f] !== undefined) {
      const n = Number(body[f]);
      if (body[f] === "" || body[f] === null || !Number.isFinite(n) || n < 0) {
        throw httpError(400, `${f} must be a non-negative number`);
      }
    }
  }
}

exports.createZone = async (req, res, next) => {
  try {
    const body = req.body || {};
    const { stadium, name, priceMAD, capacity, gate } = body;
    if (!stadium || !name || priceMAD === undefined || capacity === undefined) {
      throw httpError(400, "stadium, name, priceMAD and capacity are required");
    }
    checkZoneNumbers(body);
    if (!mongoose.isValidObjectId(stadium) || !(await Stadium.exists({ _id: stadium }))) {
      throw httpError(400, "Stadium not found");
    }
    const zone = await Zone.create({ stadium, name, priceMAD: Number(priceMAD), capacity: Number(capacity), gate });
    await refreshMinPrice(zone.stadium);
    res.status(201).json({ success: true, data: zone });
  } catch (err) {
    next(err);
  }
};

exports.updateZone = async (req, res, next) => {
  try {
    requireId(req.params.id, "Zone");
    const zone = await Zone.findById(req.params.id);
    if (!zone) throw httpError(404, "Zone not found");
    const body = req.body || {};
    checkZoneNumbers(body);
    const data = pick(body, ["name", "priceMAD", "capacity", "gate"]);
    if (data.priceMAD !== undefined) data.priceMAD = Number(data.priceMAD);
    if (data.capacity !== undefined) data.capacity = Number(data.capacity);
    zone.set(data);
    await zone.save();
    await refreshMinPrice(zone.stadium);
    res.json({ success: true, data: zone });
  } catch (err) {
    next(err);
  }
};

exports.deleteZone = async (req, res, next) => {
  try {
    requireId(req.params.id, "Zone");
    const zone = await Zone.findById(req.params.id);
    if (!zone) throw httpError(404, "Zone not found");
    if (await Order.exists({ zone: zone._id })) throw httpError(409, "Zone has orders");
    await zone.deleteOne();
    await refreshMinPrice(zone.stadium);
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
};

// ---------- orders ----------
exports.listOrders = async (req, res, next) => {
  try {
    await expireOldPendingOrders();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const { status, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search && String(search).trim()) {
      const re = new RegExp(stats.escapeRegex(String(search).trim()), "i");
      const [users, payments] = await Promise.all([
        User.find({ $or: [{ name: re }, { email: re }, { phone: re }] }).select("_id").lean(),
        Payment.find({ reference: re }).select("order").lean(),
      ]);
      filter.$or = [
        { user: { $in: users.map((u) => u._id) } },
        { _id: { $in: payments.map((p) => p.order) } },
      ];
    }
    const [total, orders] = await Promise.all([
      Order.countDocuments(filter),
      stats
        .populateOrders(Order.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit))
        .lean(),
    ]);
    res.json({ success: true, data: await stats.formatAdminOrders(orders), page, limit, total });
  } catch (err) {
    next(err);
  }
};

// ---------- users ----------
exports.listUsers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search && String(search).trim()) {
      const re = new RegExp(stats.escapeRegex(String(search).trim()), "i");
      filter.$or = [{ name: re }, { email: re }, { phone: re }, { cin: re }];
    }
    const users = await User.find(filter).select("-password").sort({ createdAt: -1 }).lean();
    const ids = users.map((u) => u._id);
    const [orderCounts, ticketCounts] = await Promise.all([
      Order.aggregate([{ $match: { user: { $in: ids } } }, { $group: { _id: "$user", n: { $sum: 1 } } }]),
      Ticket.aggregate([{ $match: { user: { $in: ids } } }, { $group: { _id: "$user", n: { $sum: 1 } } }]),
    ]);
    const oc = new Map(orderCounts.map((r) => [String(r._id), r.n]));
    const tc = new Map(ticketCounts.map((r) => [String(r._id), r.n]));
    const data = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      cin: u.cin,
      role: u.role,
      isActive: u.isActive !== false,
      createdAt: u.createdAt,
      ordersCount: oc.get(String(u._id)) || 0,
      ticketsCount: tc.get(String(u._id)) || 0,
    }));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

exports.setUserStatus = async (req, res, next) => {
  try {
    requireId(req.params.id, "User");
    const { isActive } = req.body || {};
    if (typeof isActive !== "boolean") throw httpError(400, "isActive must be a boolean");
    if (String(req.user._id) === String(req.params.id)) throw httpError(400, "You cannot change your own status");
    const user = await User.findByIdAndUpdate(req.params.id, { $set: { isActive } }, { new: true }).select("-password").lean();
    if (!user) throw httpError(404, "User not found");
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

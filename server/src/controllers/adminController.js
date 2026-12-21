const mongoose = require("mongoose");
const Match = require("../models/Match");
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

// ---------- stats ----------
exports.stats = async (req, res, next) => {
  try {
    res.json({ success: true, data: await stats.getStats({ clubId: req.clubId }) });
  } catch (err) {
    next(err);
  }
};

// ---------- matches ----------
exports.listMatches = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};
    if (req.clubId) filter.club = req.clubId;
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
        club: m.club,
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

// Editable by the owning club: competition, opponent, kickoff, status.
// Home team and stadium always come from the club, never from the request.
function readMatchBody(body, { partial }) {
  const out = {};
  for (const f of ["competition", "awayTeam"]) {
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
  if (body.status !== undefined) {
    if (!MATCH_STATUSES.includes(body.status)) throw httpError(400, `status must be one of ${MATCH_STATUSES.join(", ")}`);
    out.status = body.status;
  }
  return out;
}

async function ownedMatch(req) {
  requireId(req.params.id, "Match");
  const filter = { _id: req.params.id };
  if (req.clubId) filter.club = req.clubId; // a club only ever finds its own matches
  const match = await Match.findOne(filter);
  if (!match) throw httpError(404, "Match not found");
  return match;
}

// Club accounts only: the home club creates its matches, in its own stadium.
exports.createMatch = async (req, res, next) => {
  try {
    if (!req.club) throw httpError(403, "Only a club can create matches");
    const data = readMatchBody(req.body || {}, { partial: false });
    if (data.awayTeam.toLowerCase() === req.club.name.toLowerCase()) throw httpError(400, "The opponent must be another team");
    const zones = await Zone.find({ stadium: req.club.stadium }).select("priceMAD").lean();
    const match = await Match.create({
      ...data,
      club: req.club._id,
      homeTeam: req.club.name,
      stadium: req.club.stadium,
      minPriceMAD: zones.length ? Math.min(...zones.map((z) => z.priceMAD)) : 0,
    });
    res.status(201).json({ success: true, data: match });
  } catch (err) {
    next(err);
  }
};

exports.updateMatch = async (req, res, next) => {
  try {
    const match = await ownedMatch(req);
    match.set(readMatchBody(req.body || {}, { partial: true }));
    await match.save();
    res.json({ success: true, data: match });
  } catch (err) {
    next(err);
  }
};

exports.deleteMatch = async (req, res, next) => {
  try {
    const match = await ownedMatch(req);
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

// ---------- orders ----------
exports.listOrders = async (req, res, next) => {
  try {
    await expireOldPendingOrders();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const { status, search } = req.query;
    const filter = { ...(await stats.orderScope(req.clubId)) };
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
    const filter = { role: "USER" };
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

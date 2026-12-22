const mongoose = require("mongoose");
const Order = require("../models/Order");
const Match = require("../models/Match");
const Payment = require("../models/Payment");
const Zone = require("../models/Zone");

const oid = (id) => new mongoose.Types.ObjectId(String(id));

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Map(String(stadiumId) -> total capacity)
async function getCapacityByStadium(stadiumIds) {
  const match = stadiumIds ? { stadium: { $in: stadiumIds.map(oid) } } : {};
  const rows = await Zone.aggregate([
    { $match: match },
    { $group: { _id: "$stadium", capacity: { $sum: "$capacity" } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), r.capacity]));
}

// Map(String(matchId) -> { sold, revenueMAD }) from CONFIRMED orders
async function getSalesByMatch(matchIds) {
  const match = { status: "CONFIRMED" };
  if (matchIds) match.match = { $in: matchIds.map(oid) };
  const rows = await Order.aggregate([
    { $match: match },
    { $group: { _id: "$match", sold: { $sum: "$quantity" }, revenueMAD: { $sum: "$totalMAD" } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), { sold: r.sold, revenueMAD: r.revenueMAD }]));
}

const pct = (a, b) => (b > 0 ? Math.round((a / b) * 1000) / 10 : 0);

// Admin order item shape. `orders` must have user/match/zone populated.
async function formatAdminOrders(orders, { anonymous = false } = {}) {
  const payments = await Payment.find({ order: { $in: orders.map((o) => o._id) } }).lean();
  const byOrder = new Map(payments.map((p) => [String(p.order), p]));
  return orders.map((o) => {
    const p = byOrder.get(String(o._id));
    return {
      _id: o._id,
      status: o.status,
      quantity: o.quantity,
      unitPriceMAD: o.unitPriceMAD,
      totalMAD: o.totalMAD,
      createdAt: o.createdAt,
      expiresAt: o.expiresAt,
      // The super-admin sees sales, not supporters: identities are only for the club that sold the ticket.
      user: anonymous
        ? null
        : o.user
        ? { _id: o.user._id, name: o.user.name, email: o.user.email, phone: o.user.phone }
        : null,
      match: o.match
        ? {
            _id: o.match._id,
            homeTeam: o.match.homeTeam,
            awayTeam: o.match.awayTeam,
            competition: o.match.competition,
            kickoffAt: o.match.kickoffAt,
          }
        : null,
      zone: o.zone ? { _id: o.zone._id, name: o.zone.name } : null,
      payment: p
        ? { reference: p.reference, agencyCode: p.agencyCode, status: p.status, paidAt: p.paidAt || null }
        : null,
    };
  });
}

function populateOrders(query) {
  return query
    .populate("user", "name email phone")
    .populate("match", "homeTeam awayTeam competition kickoffAt")
    .populate("zone", "name");
}

// Orders of a club = orders placed on the matches it owns.
async function orderScope(clubId) {
  if (!clubId) return {};
  return { match: { $in: await Match.find({ club: clubId }).distinct("_id") } };
}

// clubId set: numbers for that club only. Without it: the whole platform.
async function getStats({ clubId } = {}) {
  const { expireOldPendingOrders } = require("./stock");
  await expireOldPendingOrders();

  const scope = await orderScope(clubId);
  const matchScope = clubId ? { club: clubId } : {};
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(today.getTime() - 13 * 86400000);

  const [totals, byStatus, upcoming, usersCount, daily, recent] = await Promise.all([
    Order.aggregate([
      { $match: { status: "CONFIRMED", ...scope } },
      { $group: { _id: null, revenueMAD: { $sum: "$totalMAD" }, tickets: { $sum: "$quantity" } } },
    ]),
    Order.aggregate([{ $match: scope }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
    Match.find({ ...matchScope, kickoffAt: { $gte: now }, status: { $in: ["SCHEDULED", "OPEN"] } }).lean(),
    clubId ? Order.distinct("user", scope).then((u) => u.length) : Promise.resolve(0),
    Order.aggregate([
      { $match: { status: "CONFIRMED", createdAt: { $gte: start }, ...scope } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } },
          tickets: { $sum: "$quantity" },
          revenueMAD: { $sum: "$totalMAD" },
        },
      },
    ]),
    populateOrders(Order.find(scope).sort({ createdAt: -1 }).limit(8)).lean(),
  ]);

  const ordersByStatus = { PENDING: 0, CONFIRMED: 0, FAILED: 0, CANCELLED: 0, EXPIRED: 0 };
  let ordersTotal = 0;
  for (const r of byStatus) {
    ordersByStatus[r._id] = r.n;
    ordersTotal += r.n;
  }

  const upIds = upcoming.map((m) => m._id);
  const [sales, capByStadium] = await Promise.all([
    getSalesByMatch(upIds),
    getCapacityByStadium([...new Set(upcoming.map((m) => String(m.stadium)))]),
  ]);

  let sold = 0;
  let cap = 0;
  const rows = upcoming.map((m) => {
    const s = sales.get(String(m._id)) || { sold: 0, revenueMAD: 0 };
    const capacity = capByStadium.get(String(m.stadium)) || 0;
    sold += s.sold;
    cap += capacity;
    return {
      _id: m._id,
      homeTeam: m.homeTeam,
      awayTeam: m.awayTeam,
      competition: m.competition,
      kickoffAt: m.kickoffAt,
      sold: s.sold,
      capacity,
      fillRate: pct(s.sold, capacity),
      revenueMAD: s.revenueMAD,
    };
  });
  const topMatches = rows.sort((a, b) => b.revenueMAD - a.revenueMAD).slice(0, 5);

  const dayMap = new Map(daily.map((d) => [d._id, d]));
  const salesByDay = [];
  for (let i = 0; i < 14; i++) {
    const date = new Date(start.getTime() + i * 86400000).toISOString().slice(0, 10);
    const d = dayMap.get(date);
    salesByDay.push({ date, tickets: d ? d.tickets : 0, revenueMAD: d ? d.revenueMAD : 0 });
  }

  // Super-admin only: the same figures, grouped club by club.
  let byClub;
  if (!clubId) {
    const Club = require("../models/Club");
    const [clubs, ms, allSales, orderRows, dailyByMatch] = await Promise.all([
      Club.find({}).lean(),
      Match.find({}).select("club").lean(),
      getSalesByMatch(),
      Order.aggregate([{ $group: { _id: { match: "$match", status: "$status" }, n: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { status: "CONFIRMED", createdAt: { $gte: start } } },
        { $group: { _id: { match: "$match", day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } } }, tickets: { $sum: "$quantity" } } },
      ]),
    ]);
    const clubOfMatch = new Map(ms.map((m) => [String(m._id), String(m.club)]));
    const days = salesByDay.map((d) => d.date);
    const per = new Map(
      clubs.map((c) => [String(c._id), { _id: c._id, name: c.name, short: c.short, logo: c.logo || null, isActive: c.isActive !== false, matchesCount: 0, upcomingMatches: 0, ordersCount: 0, confirmedOrders: 0, sold: 0, revenueMAD: 0, fillRate: 0, trend: days.map(() => 0), _upSold: 0, _upCap: 0 }])
    );
    for (const m of ms) if (per.get(String(m.club))) per.get(String(m.club)).matchesCount++;
    for (const [mid, sale] of allSales) {
      const row = per.get(clubOfMatch.get(mid));
      if (row) {
        row.sold += sale.sold;
        row.revenueMAD += sale.revenueMAD;
      }
    }
    for (const r of orderRows) {
      const row = per.get(clubOfMatch.get(String(r._id.match)));
      if (!row) continue;
      row.ordersCount += r.n;
      if (r._id.status === "CONFIRMED") row.confirmedOrders += r.n;
    }
    for (const r of dailyByMatch) {
      const row = per.get(clubOfMatch.get(String(r._id.match)));
      const k = days.indexOf(r._id.day);
      if (row && k >= 0) row.trend[k] += r.tickets;
    }
    for (const r of rows) {
      const row = per.get(clubOfMatch.get(String(r._id)));
      if (!row) continue;
      row.upcomingMatches++;
      row._upSold += r.sold;
      row._upCap += r.capacity;
    }
    byClub = [...per.values()]
      .map(({ _upSold, _upCap, ...c }) => ({ ...c, fillRate: pct(_upSold, _upCap) }))
      .sort((a, b) => b.revenueMAD - a.revenueMAD);
  }

  return {
    byClub,
    revenueMAD: totals[0]?.revenueMAD || 0,
    ticketsSold: totals[0]?.tickets || 0,
    ordersTotal,
    ordersByStatus,
    upcomingMatches: upcoming.length,
    usersCount: clubId ? usersCount : undefined, // the federation never sees supporter counts or identities
    fillRate: pct(sold, cap),
    salesByDay,
    topMatches,
    recentOrders: await formatAdminOrders(recent, { anonymous: !clubId }),
  };
}

module.exports = {
  escapeRegex,
  getCapacityByStadium,
  getSalesByMatch,
  formatAdminOrders,
  populateOrders,
  getStats,
  orderScope,
  pct,
};

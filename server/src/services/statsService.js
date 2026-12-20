const Order = require("../models/Order");
const Ticket = require("../models/Ticket");
const Match = require("../models/Match");
const Zone = require("../models/Zone");
const User = require("../models/User");
const { expireOldPendingOrders } = require("./stock");

/**
 * Compute dashboard KPIs, match fill rates, and daily revenue via MongoDB aggregations.
 */
async function getDashboardStats() {
  await expireOldPendingOrders();
  const now = new Date();

  const [
    revenueAgg,
    ordersByStatusAgg,
    ticketsSoldCount,
    upcomingMatchesCount,
    activeUsersCount,
    totalUsersCount,
    matches,
    zones,
    confirmedByMatchAgg,
    revenueByDayAgg,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { status: "CONFIRMED" } },
      { $group: { _id: null, totalRevenueMAD: { $sum: "$totalMAD" }, confirmedOrders: { $sum: 1 }, ticketsFromOrders: { $sum: "$quantity" } } },
    ]),
    Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 }, totalMAD: { $sum: "$totalMAD" } } },
    ]),
    Ticket.countDocuments({ status: { $ne: "CANCELLED" } }),
    Match.countDocuments({ isArchived: { $ne: true }, kickoffAt: { $gte: now }, status: { $in: ["SCHEDULED", "OPEN"] } }),
    User.countDocuments({ role: "USER", isActive: { $ne: false } }),
    User.countDocuments({ role: "USER" }),
    Match.find({ isArchived: { $ne: true } }).populate("stadium").sort({ kickoffAt: 1 }).lean(),
    Zone.find({}).lean(),
    Order.aggregate([
      { $match: { status: "CONFIRMED" } },
      { $group: { _id: "$match", ticketsSold: { $sum: "$quantity" }, revenueMAD: { $sum: "$totalMAD" } } },
    ]),
    Order.aggregate([
      { $match: { status: "CONFIRMED" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenueMAD: { $sum: "$totalMAD" },
          orders: { $sum: 1 },
          tickets: { $sum: "$quantity" },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 14 },
    ]),
  ]);

  const capacityByStadium = {};
  for (const z of zones) {
    const sid = String(z.stadium);
    capacityByStadium[sid] = (capacityByStadium[sid] || 0) + z.capacity;
  }

  const soldMap = {};
  for (const row of confirmedByMatchAgg) {
    soldMap[String(row._id)] = { ticketsSold: row.ticketsSold, revenueMAD: row.revenueMAD };
  }

  const fillRatePerMatch = matches.map((m) => {
    const sid = String(m.stadium?._id || m.stadium);
    const totalCapacity = capacityByStadium[sid] || 0;
    const stats = soldMap[String(m._id)] || { ticketsSold: 0, revenueMAD: 0 };
    const fillRatePct = totalCapacity > 0 ? Math.min(100, Math.round((stats.ticketsSold / totalCapacity) * 1000) / 10) : 0;
    return {
      matchId: m._id,
      label: `${m.homeTeam} vs ${m.awayTeam}`,
      competition: m.competition,
      stadium: m.stadium?.name || "-",
      kickoffAt: m.kickoffAt,
      status: m.status,
      totalCapacity,
      ticketsSold: stats.ticketsSold,
      revenueMAD: stats.revenueMAD,
      fillRatePct,
    };
  });

  const avgFillRatePct =
    fillRatePerMatch.length > 0
      ? Math.round((fillRatePerMatch.reduce((acc, m) => acc + m.fillRatePct, 0) / fillRatePerMatch.length) * 10) / 10
      : 0;

  const ordersByStatus = {};
  for (const s of ordersByStatusAgg) {
    ordersByStatus[s._id] = { count: s.count, totalMAD: s.totalMAD };
  }

  const revSummary = revenueAgg[0] || { totalRevenueMAD: 0, confirmedOrders: 0, ticketsFromOrders: 0 };

  return {
    kpis: {
      totalRevenueMAD: revSummary.totalRevenueMAD,
      confirmedOrders: revSummary.confirmedOrders,
      ticketsSold: ticketsSoldCount || revSummary.ticketsFromOrders,
      upcomingMatches: upcomingMatchesCount,
      activeUsers: activeUsersCount,
      totalUsers: totalUsersCount,
      avgFillRatePct,
    },
    ordersByStatus,
    fillRatePerMatch,
    revenueByDay: revenueByDayAgg.map((d) => ({
      date: d._id,
      revenueMAD: d.revenueMAD,
      orders: d.orders,
      tickets: d.tickets,
    })),
  };
}

module.exports = { getDashboardStats };

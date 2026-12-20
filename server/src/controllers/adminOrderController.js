const Order = require("../models/Order");
const Payment = require("../models/Payment");
const Ticket = require("../models/Ticket");
const User = require("../models/User");
const { expireOldPendingOrders } = require("../services/stock");

exports.listOrders = async (req, res, next) => {
  try {
    await expireOldPendingOrders();
    const { status, match, user, search } = req.query;
    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || "20", 10)));

    const filter = {};
    if (status) filter.status = status;
    if (match) filter.match = match;
    if (user) filter.user = user;

    if (search) {
      const re = new RegExp(search.trim(), "i");
      const matchedUsers = await User.find({
        $or: [{ name: re }, { email: re }, { cin: re }, { phone: re }],
      })
        .select("_id")
        .lean();
      filter.user = { $in: matchedUsers.map((u) => u._id) };
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("user", "name email phone cin")
        .populate({ path: "match", select: "homeTeam awayTeam competition kickoffAt stadium", populate: { path: "stadium", select: "name city" } })
        .populate("zone", "name priceMAD gate")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter),
    ]);

    res.json({ success: true, data: orders, page, limit, total });
  } catch (err) {
    next(err);
  }
};

exports.getOrderDetail = async (req, res, next) => {
  try {
    await expireOldPendingOrders();
    const order = await Order.findById(req.params.id)
      .populate("user", "name email phone cin isActive")
      .populate({ path: "match", select: "homeTeam awayTeam competition kickoffAt status stadium", populate: { path: "stadium", select: "name city" } })
      .populate("zone", "name priceMAD capacity gate")
      .lean();

    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    const [payment, tickets] = await Promise.all([
      Payment.findOne({ order: order._id }).lean(),
      Ticket.find({ order: order._id }).select("seat gate status createdAt").lean(),
    ]);

    res.json({ success: true, data: { ...order, payment, tickets } });
  } catch (err) {
    next(err);
  }
};

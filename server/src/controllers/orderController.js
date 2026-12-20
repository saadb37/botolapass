const mongoose = require("mongoose");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const { createOrder } = require("../services/orderService");
const { expireOldPendingOrders } = require("../services/stock");

exports.create = async (req, res, next) => {
  try {
    const { matchId, zoneId, quantity } = req.body;
    if (!matchId || !zoneId || quantity == null) {
      return res.status(400).json({ success: false, message: "matchId, zoneId and quantity are required" });
    }
    const order = await createOrder({
      userId: req.user._id,
      matchId,
      zoneId,
      quantity: Number(quantity),
    });
    const payment = await Payment.findOne({ order: order._id }).lean();
    res.status(201).json({ success: true, data: { order, payment } });
  } catch (err) {
    next(err);
  }
};

exports.myOrders = async (req, res, next) => {
  try {
    await expireOldPendingOrders();
    const orders = await Order.find({ user: req.user._id })
      .populate({ path: "match", populate: { path: "stadium" } })
      .populate("zone")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    await expireOldPendingOrders();
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
      .populate({ path: "match", populate: { path: "stadium" } })
      .populate("zone")
      .lean();
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    const payment = await Payment.findOne({ order: order._id }).lean();
    res.json({ success: true, data: { order, payment } });
  } catch (err) {
    next(err);
  }
};

exports.cancel = async (req, res, next) => {
  try {
    await expireOldPendingOrders();
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    if (order.status !== "PENDING") {
      return res.status(400).json({ success: false, message: `Only PENDING orders can be cancelled (status: ${order.status})` });
    }
    order.status = "CANCELLED";
    await order.save();
    const payment = await Payment.findOneAndUpdate(
      { order: order._id },
      { $set: { status: "FAILED" } },
      { new: true }
    ).lean();
    res.json({ success: true, data: { order, payment } });
  } catch (err) {
    next(err);
  }
};

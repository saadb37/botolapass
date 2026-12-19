const { confirmCtmPayment } = require("../services/orderService");
const Payment = require("../models/Payment");

exports.confirmCtm = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ success: false, message: "orderId is required" });
    const result = await confirmCtmPayment({ orderId, userId: req.user._id });
    res.json({ success: true, data: result });
  } catch (err) {
    // mark payment failed on generic failure if pending
    if (req.body?.orderId) {
      try {
        await Payment.findOneAndUpdate({ order: req.body.orderId, status: "PENDING" }, { $set: { status: "FAILED" } });
      } catch (_) {}
    }
    next(err);
  }
};

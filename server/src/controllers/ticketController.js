const QRCode = require("qrcode");
const Ticket = require("../models/Ticket");
const Match = require("../models/Match");
const { verifyPayload } = require("../utils/qr");

exports.myTickets = async (req, res, next) => {
  try {
    const tickets = await Ticket.find({ user: req.user._id })
      .populate({ path: "match", populate: { path: "stadium" } })
      .populate("zone")
      .populate("order")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: tickets });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const ticket = await Ticket.findOne({ _id: req.params.id, user: req.user._id })
      .populate({ path: "match", populate: { path: "stadium" } })
      .populate("zone")
      .populate("order")
      .lean();
    if (!ticket) return res.status(404).json({ success: false, message: "Ticket not found" });
    res.json({ success: true, data: ticket });
  } catch (err) {
    next(err);
  }
};

exports.qr = async (req, res, next) => {
  try {
    const ticket = await Ticket.findOne({ _id: req.params.id, user: req.user._id }).populate("match");
    if (!ticket) return res.status(404).json({ success: false, message: "Ticket not found" });
    if (ticket.status !== "VALID") {
      return res.status(400).json({ success: false, message: "Ticket is not valid" });
    }

    const match = ticket.match;
    const kickoff = new Date(match.kickoffAt);
    const now = new Date();
    const diffMs = kickoff.getTime() - now.getTime();
    const fourHoursMs = 4 * 60 * 60 * 1000;
    if (diffMs > fourHoursMs) {
      const availableAt = new Date(kickoff.getTime() - fourHoursMs);
      return res.status(403).json({
        success: false,
        message: "QR code available 4 hours before kickoff",
        data: { availableAt, kickoffAt: kickoff },
      });
    }

    const payload = ticket.qrPayload;
    if (!verifyPayload(payload)) {
      return res.status(500).json({ success: false, message: "Ticket QR payload is invalid" });
    }

    const qrDataUrl = await QRCode.toDataURL(JSON.stringify(payload));
    res.json({ success: true, data: { qrDataUrl, payload } });
  } catch (err) {
    next(err);
  }
};

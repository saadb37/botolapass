const Match = require("../models/Match");
const Zone = require("../models/Zone");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const Ticket = require("../models/Ticket");
const { pendingExpiryDate, getRemainingSeats, expireOldPendingOrders } = require("./stock");
const { generateReference } = require("../utils/ctmReference");
const { signPayload, VERSION } = require("../utils/qr");

async function createOrder({ userId, matchId, zoneId, quantity }) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 4) {
    const err = new Error("Quantity must be between 1 and 4");
    err.status = 400;
    throw err;
  }

  const match = await Match.findById(matchId);
  if (!match) { const e = new Error("Match not found"); e.status = 404; throw e; }
  if (!["SCHEDULED", "OPEN"].includes(match.status)) {
    const e = new Error("Match is not open for booking"); e.status = 400; throw e;
  }

  const zone = await Zone.findById(zoneId);
  if (!zone) { const e = new Error("Zone not found"); e.status = 404; throw e; }
  if (String(zone.stadium) !== String(match.stadium)) {
    const e = new Error("Zone does not belong to this match stadium"); e.status = 400; throw e;
  }

  const remaining = await getRemainingSeats(zone._id, zone.capacity, match._id);
  if (remaining < quantity) {
    const e = new Error("Not enough seats available in this zone"); e.status = 409; throw e;
  }

  const unitPriceMAD = zone.priceMAD;
  const order = await Order.create({
    user: userId,
    match: match._id,
    zone: zone._id,
    quantity,
    unitPriceMAD,
    totalMAD: unitPriceMAD * quantity,
    status: "PENDING",
    expiresAt: pendingExpiryDate(),
  });

  // create pending payment with reference (CTM simulation)
  const { reference, agencyCode } = generateReference();
  await Payment.create({
    order: order._id,
    method: "CTM",
    reference,
    agencyCode,
    status: "PENDING",
  });

  return order;
}

async function confirmCtmPayment({ orderId, userId }) {
  await expireOldPendingOrders();
  const order = await Order.findOne({ _id: orderId, user: userId }).populate("match").populate("zone");
  if (!order) { const e = new Error("Order not found"); e.status = 404; throw e; }
  if (order.status === "CONFIRMED") {
    const payment = await Payment.findOne({ order: order._id });
    const tickets = await Ticket.find({ order: order._id });
    return { order, payment, tickets, alreadyConfirmed: true };
  }
  if (order.status !== "PENDING") {
    const e = new Error(`Order cannot be confirmed (status: ${order.status})`); e.status = 400; throw e;
  }
  if (order.expiresAt <= new Date()) {
    order.status = "EXPIRED";
    await order.save();
    const e = new Error("Order expired"); e.status = 400; throw e;
  }

  // recheck stock before confirming
  const remaining = await getRemainingSeats(order.zone._id, order.zone.capacity, order.match._id);
  // remaining already counts this pending order; ensure still valid
  if (remaining < 0) { const e = new Error("Not enough seats available"); e.status = 409; throw e; }

  order.status = "CONFIRMED";
  await order.save();

  const payment = await Payment.findOneAndUpdate(
    { order: order._id },
    { $set: { status: "CONFIRMED", paidAt: new Date() } },
    { new: true }
  );

  // create N tickets
  const existing = await Ticket.countDocuments({ order: order._id });
  const seatBase = await Ticket.countDocuments({ match: order.match._id || order.match, zone: order.zone._id || order.zone });
  const tickets = [];
  for (let i = existing; i < order.quantity; i++) {
    const seat = `${order.zone.name}-${seatBase + (i - existing) + 1}`;
    const ticket = await Ticket.create({
      order: order._id,
      user: order.user,
      match: order.match._id || order.match,
      zone: order.zone._id || order.zone,
      seat,
      gate: order.zone.gate,
      status: "VALID",
    });
    ticket.qrPayload = signPayload({
      ticketId: String(ticket._id),
      matchId: String(order.match._id || order.match),
      orderId: String(order._id),
      version: VERSION,
    });
    await ticket.save();
    tickets.push(ticket);
  }

  const allTickets = existing > 0 ? await Ticket.find({ order: order._id }) : tickets;
  return { order, payment, tickets: allTickets, alreadyConfirmed: false };
}

module.exports = { createOrder, confirmCtmPayment };

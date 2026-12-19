const crypto = require("crypto");

const VERSION = 1;

function signPayload(payload) {
  const secret = process.env.QR_HMAC_SECRET || "dev-secret";
  const data = `${payload.ticketId}|${payload.matchId}|${payload.orderId}|${payload.version}`;
  const signature = crypto.createHmac("sha256", secret).update(data).digest("hex");
  return { ...payload, signature };
}

function verifyPayload(payload) {
  if (!payload) return false;
  const { ticketId, matchId, orderId, version, signature } = payload;
  if (!ticketId || !matchId || !orderId || !version || !signature) return false;
  const expected = signPayload({ ticketId, matchId, orderId, version }).signature;
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

module.exports = { VERSION, signPayload, verifyPayload };

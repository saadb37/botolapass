const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const Club = require("../models/Club");
const Stadium = require("../models/Stadium");
const Zone = require("../models/Zone");
const Match = require("../models/Match");
const User = require("../models/User");
const stats = require("../services/statsService");
const cleanLogo = require("../utils/logo");

// Super-admin only: create and manage the club accounts.

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

const str = (v) => (typeof v === "string" ? v.trim() : "");
const shortOf = (name) => name.replace(/[^A-Za-zÀ-ÿ ]/g, "").split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 5).toUpperCase();

// The account needs a phone and a CIN like any user; clubs get placeholders nobody logs in with.
function placeholderIdentity() {
  const n = String(Date.now()).slice(-8) + Math.floor(Math.random() * 90 + 10);
  return { phone: `+2125${n}`, cin: `CL${n}` };
}

async function present(clubs) {
  const [stadiums, zones, users, matches, sales] = await Promise.all([
    Stadium.find({ _id: { $in: clubs.map((c) => c.stadium) } }).lean(),
    Zone.find({ stadium: { $in: clubs.map((c) => c.stadium) } }).lean(),
    User.find({ role: "CLUB", club: { $in: clubs.map((c) => c._id) } }).select("email club").lean(),
    Match.find({ club: { $in: clubs.map((c) => c._id) } }).select("club").lean(),
    stats.getSalesByMatch(),
  ]);
  const st = new Map(stadiums.map((s) => [String(s._id), s]));
  const login = new Map(users.map((u) => [String(u.club), u.email]));
  return clubs.map((c) => {
    const mine = matches.filter((m) => String(m.club) === String(c._id));
    const zs = zones.filter((z) => String(z.stadium) === String(c.stadium));
    const total = mine.reduce(
      (a, m) => {
        const s = sales.get(String(m._id));
        return s ? { sold: a.sold + s.sold, revenueMAD: a.revenueMAD + s.revenueMAD } : a;
      },
      { sold: 0, revenueMAD: 0 }
    );
    const s = st.get(String(c.stadium));
    return {
      _id: c._id,
      name: c.name,
      short: c.short,
      logo: c.logo || null,
      isActive: c.isActive !== false,
      email: login.get(String(c._id)) || null,
      stadium: s ? { name: s.name, city: s.city, address: s.address } : null,
      capacity: zs.reduce((a, z) => a + z.capacity, 0),
      matchesCount: mine.length,
      sold: total.sold,
      revenueMAD: total.revenueMAD,
      createdAt: c.createdAt,
    };
  });
}

exports.list = async (req, res, next) => {
  try {
    const clubs = await Club.find({}).sort({ name: 1 }).lean();
    res.json({ success: true, data: await present(clubs) });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  const made = {};
  try {
    const b = req.body || {};
    const name = str(b.name);
    const email = str(b.email).toLowerCase();
    const st = b.stadium || {};
    if (!name || !email || !str(st.name) || !str(st.city)) throw httpError(400, "name, email, stadium.name and stadium.city are required");
    if (!b.logo) throw httpError(400, "logo is required");
    if (typeof b.password !== "string" || b.password.length < 6) throw httpError(400, "Password must be at least 6 characters");
    if (await Club.exists({ name: new RegExp(`^${stats.escapeRegex(name)}$`, "i") })) throw httpError(409, "name already exists");
    if (await User.exists({ email })) throw httpError(409, "email already exists");

    made.stadium = await Stadium.create({ name: str(st.name), city: str(st.city), address: str(st.address) || undefined });
    // Starter zones the club can change straight away.
    await Zone.create([
      { stadium: made.stadium._id, name: "Nord", priceMAD: 30, capacity: 1000, gate: "N1" },
      { stadium: made.stadium._id, name: "Sud", priceMAD: 30, capacity: 1000, gate: "S1" },
      { stadium: made.stadium._id, name: "Centrale", priceMAD: 100, capacity: 500, gate: "C1" },
    ]);
    made.club = await Club.create({ name, short: str(b.short) || shortOf(name), stadium: made.stadium._id, logo: cleanLogo(b.logo) });
    made.user = await User.create({
      name: `Compte ${name}`,
      email,
      ...placeholderIdentity(),
      password: await bcrypt.hash(b.password, 10),
      role: "CLUB",
      club: made.club._id,
    });
    const [row] = await present([made.club.toObject()]);
    res.status(201).json({ success: true, data: row });
  } catch (err) {
    // No transactions without a replica set: undo what was created.
    if (made.user) await made.user.deleteOne().catch(() => {});
    if (made.club) await made.club.deleteOne().catch(() => {});
    if (made.stadium) {
      await Zone.deleteMany({ stadium: made.stadium._id }).catch(() => {});
      await made.stadium.deleteOne().catch(() => {});
    }
    next(err);
  }
};

async function findClub(id) {
  if (!mongoose.isValidObjectId(id)) throw httpError(404, "Club not found");
  const club = await Club.findById(id);
  if (!club) throw httpError(404, "Club not found");
  return club;
}

exports.update = async (req, res, next) => {
  try {
    const club = await findClub(req.params.id);
    const b = req.body || {};
    if (b.name !== undefined) {
      const name = str(b.name);
      if (!name) throw httpError(400, "name is required");
      if (name !== club.name) {
        if (await Club.exists({ _id: { $ne: club._id }, name: new RegExp(`^${stats.escapeRegex(name)}$`, "i") })) throw httpError(409, "name already exists");
        club.name = name;
        await Match.updateMany({ club: club._id }, { $set: { homeTeam: name } });
      }
    }
    if (b.logo !== undefined) club.logo = cleanLogo(b.logo) || undefined;
    if (b.short !== undefined) club.short = str(b.short) || shortOf(club.name);
    if (b.email !== undefined) {
      const email = str(b.email).toLowerCase();
      if (!email) throw httpError(400, "email is required");
      const user = await User.findOne({ role: "CLUB", club: club._id });
      if (user && user.email !== email) {
        if (await User.exists({ email, _id: { $ne: user._id } })) throw httpError(409, "email already exists");
        user.email = email;
        await user.save();
      }
    }
    await club.save();
    const [row] = await present([club.toObject()]);
    res.json({ success: true, data: row });
  } catch (err) {
    next(err);
  }
};

exports.setStatus = async (req, res, next) => {
  try {
    const club = await findClub(req.params.id);
    if (typeof req.body?.isActive !== "boolean") throw httpError(400, "isActive must be a boolean");
    club.isActive = req.body.isActive;
    await club.save();
    await User.updateMany({ role: "CLUB", club: club._id }, { $set: { isActive: club.isActive } });
    const [row] = await present([club.toObject()]);
    res.json({ success: true, data: row });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const club = await findClub(req.params.id);
    const { password } = req.body || {};
    if (typeof password !== "string" || password.length < 6) throw httpError(400, "Password must be at least 6 characters");
    await User.updateMany({ role: "CLUB", club: club._id }, { $set: { password: await bcrypt.hash(password, 10) } });
    res.json({ success: true, data: { reset: true } });
  } catch (err) {
    next(err);
  }
};

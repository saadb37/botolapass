const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Club = require("../models/Club");

function signToken(user) {
  return jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

function safeUser(user, club) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    cin: user.cin,
    role: user.role,
    club: club ? { id: club._id, name: club.name, short: club.short } : undefined,
  };
}

async function clubOf(user) {
  return user.role === "CLUB" && user.club ? Club.findById(user.club).select("name short isActive").lean() : null;
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, phone, cin, password } = req.body;
    if (!name || !email || !phone || !cin || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { phone }, { cin: cin.toUpperCase() }] });
    if (existing) {
      const field = existing.email === email.toLowerCase() ? "email" : existing.phone === phone ? "phone" : "cin";
      return res.status(409).json({ success: false, message: `${field} already exists`, errors: [{ field, message: "Must be unique" }] });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, phone, cin, password: hashed, role: "USER" });
    const token = signToken(user);
    res.status(201).json({ success: true, data: { token, user: safeUser(user) } });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body; // identifier = email or phone or cin
    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: "Identifier and password are required" });
    }
    const ident = String(identifier).trim();
    const user = await User.findOne({
      $or: [{ email: ident.toLowerCase() }, { phone: ident }, { cin: ident.toUpperCase() }],
    });
    if (!user) return res.status(401).json({ success: false, message: "Invalid credentials" });
    if (user.isActive === false) return res.status(403).json({ success: false, message: "Account disabled" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const club = await clubOf(user);
    if (club && club.isActive === false) return res.status(403).json({ success: false, message: "Account disabled" });

    const token = signToken(user);
    res.json({ success: true, data: { token, user: safeUser(user, club) } });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    res.json({ success: true, data: safeUser(req.user, await clubOf(req.user)) });
  } catch (err) {
    next(err);
  }
};

const router = require("express").Router();
const Club = require("../models/Club");
const Stadium = require("../models/Stadium");

// Public list of clubs, used to pick the opponent when a club creates a match.
router.get("/", async (req, res, next) => {
  try {
    const clubs = await Club.find({ isActive: { $ne: false } }).sort({ name: 1 }).lean();
    const stadiums = await Stadium.find({ _id: { $in: clubs.map((c) => c.stadium) } }).lean();
    const city = new Map(stadiums.map((s) => [String(s._id), s.city]));
    res.json({ success: true, data: clubs.map((c) => ({ _id: c._id, name: c.name, short: c.short, logo: c.logo || null, city: city.get(String(c.stadium)) })) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

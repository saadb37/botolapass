const Stadium = require("../models/Stadium");
const Zone = require("../models/Zone");
const Match = require("../models/Match");
const Order = require("../models/Order");

async function syncMatchMinPrices(stadiumId) {
  const zones = await Zone.find({ stadium: stadiumId }).lean();
  const minPriceMAD = zones.length ? Math.min(...zones.map((z) => z.priceMAD)) : 0;
  await Match.updateMany({ stadium: stadiumId }, { $set: { minPriceMAD } });
}

exports.listStadiums = async (req, res, next) => {
  try {
    const [stadiums, zones] = await Promise.all([
      Stadium.find().sort({ createdAt: -1 }).lean(),
      Zone.find().sort({ priceMAD: 1 }).lean(),
    ]);

    const zonesByStadium = {};
    for (const z of zones) {
      const key = String(z.stadium);
      (zonesByStadium[key] = zonesByStadium[key] || []).push(z);
    }

    const data = stadiums.map((s) => {
      const sZones = zonesByStadium[String(s._id)] || [];
      const totalCapacity = sZones.reduce((sum, z) => sum + z.capacity, 0);
      return { ...s, zones: sZones, totalCapacity };
    });

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

exports.createStadium = async (req, res, next) => {
  try {
    const { name, city, address } = req.body;
    const stadium = await Stadium.create({ name: name.trim(), city: city.trim(), address: address?.trim() || "" });
    res.status(201).json({ success: true, data: { ...stadium.toObject(), zones: [], totalCapacity: 0 } });
  } catch (err) {
    next(err);
  }
};

exports.updateStadium = async (req, res, next) => {
  try {
    const { name, city, address } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (city !== undefined) updates.city = city.trim();
    if (address !== undefined) updates.address = address.trim();

    const stadium = await Stadium.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!stadium) return res.status(404).json({ success: false, message: "Stadium not found" });
    res.json({ success: true, data: stadium });
  } catch (err) {
    next(err);
  }
};

exports.deleteStadium = async (req, res, next) => {
  try {
    const hasMatches = await Match.exists({ stadium: req.params.id });
    if (hasMatches) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete stadium linked to existing matches",
      });
    }

    const stadium = await Stadium.findByIdAndDelete(req.params.id);
    if (!stadium) return res.status(404).json({ success: false, message: "Stadium not found" });

    await Zone.deleteMany({ stadium: req.params.id });
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
};

exports.listZones = async (req, res, next) => {
  try {
    const filter = req.query.stadium ? { stadium: req.query.stadium } : {};
    const zones = await Zone.find(filter).populate("stadium", "name city").sort({ priceMAD: 1 }).lean();
    res.json({ success: true, data: zones });
  } catch (err) {
    next(err);
  }
};

exports.createZone = async (req, res, next) => {
  try {
    const stadiumId = req.params.stadiumId || req.body.stadium;
    const stadium = await Stadium.findById(stadiumId);
    if (!stadium) return res.status(404).json({ success: false, message: "Stadium not found" });

    const { name, priceMAD, capacity, gate } = req.body;
    const zone = await Zone.create({
      stadium: stadiumId,
      name: name.trim(),
      priceMAD: Number(priceMAD),
      capacity: Number(capacity),
      gate: gate?.trim() || "",
    });
    await syncMatchMinPrices(stadiumId);

    res.status(201).json({ success: true, data: zone });
  } catch (err) {
    next(err);
  }
};

exports.updateZone = async (req, res, next) => {
  try {
    const { name, priceMAD, capacity, gate } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (priceMAD !== undefined) updates.priceMAD = Number(priceMAD);
    if (capacity !== undefined) updates.capacity = Number(capacity);
    if (gate !== undefined) updates.gate = gate.trim();

    const zone = await Zone.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!zone) return res.status(404).json({ success: false, message: "Zone not found" });

    await syncMatchMinPrices(zone.stadium);
    res.json({ success: true, data: zone });
  } catch (err) {
    next(err);
  }
};

exports.deleteZone = async (req, res, next) => {
  try {
    const hasOrders = await Order.exists({ zone: req.params.id });
    if (hasOrders) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete zone with existing orders",
      });
    }

    const zone = await Zone.findByIdAndDelete(req.params.id);
    if (!zone) return res.status(404).json({ success: false, message: "Zone not found" });

    await syncMatchMinPrices(zone.stadium);
    res.json({ success: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
};

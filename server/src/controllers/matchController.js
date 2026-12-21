const Match = require("../models/Match");
const Zone = require("../models/Zone");
const { getTakenByZone, getTakenByMatchZone, expireOldPendingOrders } = require("../services/stock");

exports.list = async (req, res, next) => {
  try {
    await expireOldPendingOrders();
    const { competition, city, date, team, status, upcoming, limit } = req.query;
    const filter = {};
    if (competition) filter.competition = new RegExp(competition, "i");
    if (status) filter.status = status;
    if (team) {
      filter.$or = [
        { homeTeam: new RegExp(team, "i") },
        { awayTeam: new RegExp(team, "i") },
      ];
    }
    if (date) {
      const d = new Date(date);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      filter.kickoffAt = { $gte: d, $lt: next };
    }
    if (upcoming === "true") {
      const nowD = new Date();
      const cur = filter.kickoffAt || {};
      filter.kickoffAt = { ...cur, $gte: cur.$gte && cur.$gte > nowD ? cur.$gte : nowD };
    }

    let matches = await Match.find(filter).populate("stadium").sort({ kickoffAt: 1 }).lean();

    if (city) {
      const cityRe = new RegExp(city, "i");
      matches = matches.filter((m) => m.stadium && cityRe.test(m.stadium.city));
    }

    const limitN = Number(limit);
    if (Number.isFinite(limitN) && limitN > 0) matches = matches.slice(0, Math.floor(limitN));

    // attach minPriceMAD from zones
    const stadiumIds = [...new Set(matches.map((m) => String(m.stadium?._id || m.stadium)))];
    const zones = await Zone.find({ stadium: { $in: stadiumIds } }).lean();
    const zonesByStadium = {};
    for (const z of zones) {
      const k = String(z.stadium);
      (zonesByStadium[k] = zonesByStadium[k] || []).push(z);
    }

    const takenByMatchZone = await getTakenByMatchZone(matches.map((m) => m._id));

    const data = matches.map((m) => {
      const zs = zonesByStadium[String(m.stadium?._id || m.stadium)] || [];
      const capacity = zs.reduce((a, z) => a + z.capacity, 0);
      const remaining = zs.reduce((a, z) => a + Math.max(0, z.capacity - (takenByMatchZone.get(`${m._id}:${z._id}`) || 0)), 0);
      const minPriceMAD = zs.length ? Math.min(...zs.map((z) => z.priceMAD)) : m.minPriceMAD || 0;
      return {
        _id: m._id,
        competition: m.competition,
        homeTeam: m.homeTeam,
        awayTeam: m.awayTeam,
        kickoffAt: m.kickoffAt,
        status: m.status,
        minPriceMAD,
        capacity,
        remaining,
        stadium: m.stadium ? { _id: m.stadium._id, name: m.stadium.name, city: m.stadium.city } : null,
      };
    });

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    await expireOldPendingOrders();
    const match = await Match.findById(req.params.id).populate("stadium").lean();
    if (!match) return res.status(404).json({ success: false, message: "Match not found" });

    const zones = await Zone.find({ stadium: match.stadium._id }).lean();
    const takenByZone = await getTakenByZone(zones.map((z) => z._id), match._id);
    const zonesWithRemaining = zones.map((z) => ({
      _id: z._id,
      name: z.name,
      priceMAD: z.priceMAD,
      capacity: z.capacity,
      remaining: Math.max(0, z.capacity - (takenByZone.get(String(z._id)) || 0)),
      gate: z.gate,
    }));
    const capacity = zonesWithRemaining.reduce((a, z) => a + z.capacity, 0);
    const remaining = zonesWithRemaining.reduce((a, z) => a + z.remaining, 0);
    const minPriceMAD = zones.length ? Math.min(...zones.map((z) => z.priceMAD)) : 0;

    res.json({
      success: true,
      data: {
        _id: match._id,
        competition: match.competition,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        kickoffAt: match.kickoffAt,
        status: match.status,
        minPriceMAD,
        capacity,
        remaining,
        stadium: { _id: match.stadium._id, name: match.stadium.name, city: match.stadium.city },
        zones: zonesWithRemaining,
      },
    });
  } catch (err) {
    next(err);
  }
};

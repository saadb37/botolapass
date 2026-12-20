const Match = require("../models/Match");
const Stadium = require("../models/Stadium");
const Zone = require("../models/Zone");

async function computeMinPrice(stadiumId) {
  const zones = await Zone.find({ stadium: stadiumId }).lean();
  return zones.length ? Math.min(...zones.map((z) => z.priceMAD)) : 0;
}

exports.listMatches = async (req, res, next) => {
  try {
    const { status, competition, team, stadium, includeArchived } = req.query;
    const filter = {};
    if (includeArchived !== "true") filter.isArchived = { $ne: true };
    if (status) filter.status = status;
    if (competition) filter.competition = new RegExp(competition, "i");
    if (stadium) filter.stadium = stadium;
    if (team) {
      filter.$or = [{ homeTeam: new RegExp(team, "i") }, { awayTeam: new RegExp(team, "i") }];
    }

    const matches = await Match.find(filter).populate("stadium", "name city").sort({ kickoffAt: 1 }).lean();
    res.json({ success: true, data: matches });
  } catch (err) {
    next(err);
  }
};

exports.createMatch = async (req, res, next) => {
  try {
    const { competition, homeTeam, awayTeam, stadium, kickoffAt, status } = req.body;
    const stadiumDoc = await Stadium.findById(stadium);
    if (!stadiumDoc) return res.status(404).json({ success: false, message: "Stadium not found" });

    const minPriceMAD = await computeMinPrice(stadium);
    const match = await Match.create({
      competition: competition.trim(),
      homeTeam: homeTeam.trim(),
      awayTeam: awayTeam.trim(),
      stadium,
      kickoffAt: new Date(kickoffAt),
      status: status || "SCHEDULED",
      minPriceMAD,
    });

    const populated = await Match.findById(match._id).populate("stadium", "name city").lean();
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

exports.updateMatch = async (req, res, next) => {
  try {
    const { competition, homeTeam, awayTeam, stadium, kickoffAt, status, isArchived } = req.body;
    const updates = {};
    if (competition !== undefined) updates.competition = competition.trim();
    if (homeTeam !== undefined) updates.homeTeam = homeTeam.trim();
    if (awayTeam !== undefined) updates.awayTeam = awayTeam.trim();
    if (kickoffAt !== undefined) updates.kickoffAt = new Date(kickoffAt);
    if (status !== undefined) updates.status = status;
    if (isArchived !== undefined) updates.isArchived = Boolean(isArchived);

    if (stadium !== undefined) {
      const stadiumDoc = await Stadium.findById(stadium);
      if (!stadiumDoc) return res.status(404).json({ success: false, message: "Stadium not found" });
      updates.stadium = stadium;
      updates.minPriceMAD = await computeMinPrice(stadium);
    }

    const match = await Match.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate("stadium", "name city")
      .lean();
    if (!match) return res.status(404).json({ success: false, message: "Match not found" });

    res.json({ success: true, data: match });
  } catch (err) {
    next(err);
  }
};

exports.archiveMatch = async (req, res, next) => {
  try {
    const match = await Match.findByIdAndUpdate(
      req.params.id,
      { isArchived: true, status: "CLOSED" },
      { new: true }
    )
      .populate("stadium", "name city")
      .lean();
    if (!match) return res.status(404).json({ success: false, message: "Match not found" });

    res.json({ success: true, data: match });
  } catch (err) {
    next(err);
  }
};

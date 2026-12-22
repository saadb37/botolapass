const Club = require("../models/Club");

// For role CLUB: loads the user's club and exposes req.club / req.clubId.
// Every club route filters on req.clubId, so a club can never reach another club's data.
module.exports = async (req, res, next) => {
  try {
    if (!req.user.club) return res.status(403).json({ success: false, message: "No club linked to this account" });
    const club = await Club.findById(req.user.club);
    if (!club || club.isActive === false) return res.status(403).json({ success: false, message: "Club account disabled" });
    req.club = club;
    req.clubId = club._id;
    next();
  } catch (err) {
    next(err);
  }
};

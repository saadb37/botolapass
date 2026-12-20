const { getDashboardStats } = require("../services/statsService");

exports.getStats = async (req, res, next) => {
  try {
    const stats = await getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
};

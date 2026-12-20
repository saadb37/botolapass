const User = require("../models/User");

exports.listUsers = async (req, res, next) => {
  try {
    const { search, role, isActive } = req.query;
    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || "20", 10)));

    const filter = {};
    if (role) filter.role = role;
    if (isActive === "true") filter.isActive = true;
    if (isActive === "false") filter.isActive = false;
    if (search) {
      const re = new RegExp(search.trim(), "i");
      filter.$or = [{ name: re }, { email: re }, { phone: re }, { cin: re }];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    res.json({ success: true, data: users, page, limit, total });
  } catch (err) {
    next(err);
  }
};

exports.toggleUserActive = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: "Cannot disable your own admin account" });
    }

    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const nextActive = typeof req.body?.isActive === "boolean" ? req.body.isActive : !user.isActive;
    user.isActive = nextActive;
    await user.save();

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

module.exports = (err, req, res, next) => {
  console.error(err);
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors || {}).map((e) => ({ field: e.path, message: e.message }));
    return res.status(400).json({ success: false, message: "Validation error", errors });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({ success: false, message: `${field} already exists`, errors: [{ field, message: "Must be unique" }] });
  }
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
  const status = err.status || 500;
  res.status(status).json({ success: false, message: err.message || "Server error" });
};

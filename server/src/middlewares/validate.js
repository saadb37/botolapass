const mongoose = require("mongoose");

/**
 * Reusable request body validation middleware.
 * rules: { [field]: { required?: boolean, type?: "string"|"number"|"boolean"|"date"|"objectId", min?: number, max?: number, enum?: string[] } }
 */
function validate(rules) {
  return (req, res, next) => {
    const errors = [];
    const body = req.body || {};

    for (const [field, rule] of Object.entries(rules)) {
      const val = body[field];
      const missing = val === undefined || val === null || (typeof val === "string" && val.trim() === "");

      if (rule.required && missing) {
        errors.push({ field, message: `${field} is required` });
        continue;
      }
      if (missing) continue;

      if (rule.type === "string" && typeof val !== "string") {
        errors.push({ field, message: `${field} must be a string` });
      } else if (rule.type === "number") {
        const num = Number(val);
        if (Number.isNaN(num)) {
          errors.push({ field, message: `${field} must be a number` });
        } else {
          if (rule.min !== undefined && num < rule.min) errors.push({ field, message: `${field} must be >= ${rule.min}` });
          if (rule.max !== undefined && num > rule.max) errors.push({ field, message: `${field} must be <= ${rule.max}` });
        }
      } else if (rule.type === "boolean" && typeof val !== "boolean") {
        errors.push({ field, message: `${field} must be a boolean` });
      } else if (rule.type === "date" && Number.isNaN(Date.parse(val))) {
        errors.push({ field, message: `${field} must be a valid ISO date` });
      } else if (rule.type === "objectId" && !mongoose.Types.ObjectId.isValid(val)) {
        errors.push({ field, message: `${field} must be a valid ID` });
      }

      if (rule.enum && !rule.enum.includes(val)) {
        errors.push({ field, message: `${field} must be one of: ${rule.enum.join(", ")}` });
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: "Validation error", errors });
    }
    next();
  };
}

function validateObjectId(paramName = "id") {
  return (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params[paramName])) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: [{ field: paramName, message: "Invalid ID format" }],
      });
    }
    next();
  };
}

module.exports = { validate, validateObjectId };

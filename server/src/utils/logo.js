const MAX = 600 * 1024;

// Accepts a small image as a data URL (png, jpeg, webp, svg) or an https URL. Returns "" to clear.
module.exports = function cleanLogo(value) {
  if (value === null || value === "") return "";
  if (typeof value !== "string") throw Object.assign(new Error("logo must be an image"), { status: 400 });
  const v = value.trim();
  if (v.length > MAX) throw Object.assign(new Error("logo is too large (600 KB max)"), { status: 400 });
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v)) return v;
  if (/^https:\/\/[^\s"'<>]+$/.test(v)) return v;
  throw Object.assign(new Error("logo must be a PNG, JPEG or WebP image, or an https link"), { status: 400 });
};

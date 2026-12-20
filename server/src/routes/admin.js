const express = require("express");
const auth = require("../middlewares/auth");
const role = require("../middlewares/role");
const { validate, validateObjectId } = require("../middlewares/validate");

const stadiumCtrl = require("../controllers/adminStadiumController");
const matchCtrl = require("../controllers/adminMatchController");
const orderCtrl = require("../controllers/adminOrderController");
const userCtrl = require("../controllers/adminUserController");
const statsCtrl = require("../controllers/adminStatsController");

const router = express.Router();

router.use(auth, role("ADMIN"));

// Dashboard stats
router.get("/stats", statsCtrl.getStats);

// Stadiums
router.get("/stadiums", stadiumCtrl.listStadiums);
router.post(
  "/stadiums",
  validate({
    name: { required: true, type: "string" },
    city: { required: true, type: "string" },
    address: { type: "string" },
  }),
  stadiumCtrl.createStadium
);
router.patch(
  "/stadiums/:id",
  validateObjectId("id"),
  validate({
    name: { type: "string" },
    city: { type: "string" },
    address: { type: "string" },
  }),
  stadiumCtrl.updateStadium
);
router.delete("/stadiums/:id", validateObjectId("id"), stadiumCtrl.deleteStadium);

// Zones
router.get("/zones", stadiumCtrl.listZones);
router.post(
  "/stadiums/:stadiumId/zones",
  validateObjectId("stadiumId"),
  validate({
    name: { required: true, type: "string" },
    priceMAD: { required: true, type: "number", min: 0 },
    capacity: { required: true, type: "number", min: 0 },
    gate: { type: "string" },
  }),
  stadiumCtrl.createZone
);
router.post(
  "/zones",
  validate({
    stadium: { required: true, type: "objectId" },
    name: { required: true, type: "string" },
    priceMAD: { required: true, type: "number", min: 0 },
    capacity: { required: true, type: "number", min: 0 },
    gate: { type: "string" },
  }),
  stadiumCtrl.createZone
);
router.patch(
  "/zones/:id",
  validateObjectId("id"),
  validate({
    name: { type: "string" },
    priceMAD: { type: "number", min: 0 },
    capacity: { type: "number", min: 0 },
    gate: { type: "string" },
  }),
  stadiumCtrl.updateZone
);
router.delete("/zones/:id", validateObjectId("id"), stadiumCtrl.deleteZone);

// Matches
router.get("/matches", matchCtrl.listMatches);
router.post(
  "/matches",
  validate({
    competition: { required: true, type: "string" },
    homeTeam: { required: true, type: "string" },
    awayTeam: { required: true, type: "string" },
    stadium: { required: true, type: "objectId" },
    kickoffAt: { required: true, type: "date" },
    status: { type: "string", enum: ["SCHEDULED", "OPEN", "CLOSED", "FINISHED"] },
  }),
  matchCtrl.createMatch
);
router.patch(
  "/matches/:id",
  validateObjectId("id"),
  validate({
    competition: { type: "string" },
    homeTeam: { type: "string" },
    awayTeam: { type: "string" },
    stadium: { type: "objectId" },
    kickoffAt: { type: "date" },
    status: { type: "string", enum: ["SCHEDULED", "OPEN", "CLOSED", "FINISHED"] },
    isArchived: { type: "boolean" },
  }),
  matchCtrl.updateMatch
);
router.delete("/matches/:id", validateObjectId("id"), matchCtrl.archiveMatch);

// Orders
router.get("/orders", orderCtrl.listOrders);
router.get("/orders/:id", validateObjectId("id"), orderCtrl.getOrderDetail);

// Users
router.get("/users", userCtrl.listUsers);
router.patch(
  "/users/:id",
  validateObjectId("id"),
  validate({ isActive: { type: "boolean" } }),
  userCtrl.toggleUserActive
);
router.patch(
  "/users/:id/toggle",
  validateObjectId("id"),
  userCtrl.toggleUserActive
);

module.exports = router;

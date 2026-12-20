const router = require("express").Router();
const auth = require("../middlewares/auth");
const role = require("../middlewares/role");
const ctrl = require("../controllers/adminController");

router.use(auth, role("ADMIN"));

router.get("/stats", ctrl.stats);

router.get("/matches", ctrl.listMatches);
router.post("/matches", ctrl.createMatch);
router.put("/matches/:id", ctrl.updateMatch);
router.delete("/matches/:id", ctrl.deleteMatch);

router.get("/stadiums", ctrl.listStadiums);
router.post("/stadiums", ctrl.createStadium);
router.put("/stadiums/:id", ctrl.updateStadium);
router.delete("/stadiums/:id", ctrl.deleteStadium);

router.post("/zones", ctrl.createZone);
router.put("/zones/:id", ctrl.updateZone);
router.delete("/zones/:id", ctrl.deleteZone);

router.get("/orders", ctrl.listOrders);

router.get("/users", ctrl.listUsers);
router.patch("/users/:id/status", ctrl.setUserStatus);

module.exports = router;

const router = require("express").Router();
const auth = require("../middlewares/auth");
const role = require("../middlewares/role");
const clubScope = require("../middlewares/clubScope");
const admin = require("../controllers/adminController");
const ctrl = require("../controllers/clubController");

// A club account: its own matches, stadium, zones, sales and customers. Nothing else.
router.use(auth, role("CLUB"), clubScope);

router.get("/me", ctrl.me);
router.put("/stadium", ctrl.updateStadium);
router.put("/logo", ctrl.setLogo);
router.post("/zones", ctrl.createZone);
router.put("/zones/:id", ctrl.updateZone);
router.delete("/zones/:id", ctrl.deleteZone);

router.get("/stats", admin.stats);
router.get("/matches", admin.listMatches);
router.post("/matches", admin.createMatch);
router.put("/matches/:id", admin.updateMatch);
router.delete("/matches/:id", admin.deleteMatch);
router.get("/orders", admin.listOrders);
router.get("/customers", ctrl.customers);

module.exports = router;

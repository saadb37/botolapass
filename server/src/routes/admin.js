const router = require("express").Router();
const auth = require("../middlewares/auth");
const role = require("../middlewares/role");
const ctrl = require("../controllers/adminController");
const clubs = require("../controllers/clubAdminController");

// Super-admin (federation): sees the whole platform and manages the club accounts.
router.use(auth, role("ADMIN"));

router.get("/stats", ctrl.stats);

router.get("/clubs", clubs.list);
router.post("/clubs", clubs.create);
router.put("/clubs/:id", clubs.update);
router.patch("/clubs/:id/status", clubs.setStatus);
router.post("/clubs/:id/reset-password", clubs.resetPassword);

// Matches belong to their home club: the super-admin can read, close or remove them, not create them.
router.get("/matches", ctrl.listMatches);
router.put("/matches/:id", ctrl.updateMatch);
router.delete("/matches/:id", ctrl.deleteMatch);

router.get("/orders", ctrl.listOrders);

router.get("/users", ctrl.listUsers);
router.patch("/users/:id/status", ctrl.setUserStatus);

module.exports = router;

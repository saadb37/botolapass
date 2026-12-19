const router = require("express").Router();
const auth = require("../middlewares/auth");
const ctrl = require("../controllers/ticketController");

router.use(auth);
router.get("/my", ctrl.myTickets);
router.get("/:id", ctrl.getOne);
router.get("/:id/qr", ctrl.qr);

module.exports = router;

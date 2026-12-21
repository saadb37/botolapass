const router = require("express").Router();
const auth = require("../middlewares/auth");
const ctrl = require("../controllers/orderController");

router.use(auth);
router.post("/", ctrl.create);
router.get("/my", ctrl.myOrders);
router.post("/:id/cancel", ctrl.cancel);
router.get("/:id", ctrl.getOne);

module.exports = router;

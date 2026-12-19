const router = require("express").Router();
const auth = require("../middlewares/auth");
const ctrl = require("../controllers/paymentController");

router.post("/ctm/confirm", auth, ctrl.confirmCtm);

module.exports = router;

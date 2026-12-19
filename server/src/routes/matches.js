const router = require("express").Router();
const ctrl = require("../controllers/matchController");

router.get("/", ctrl.list);
router.get("/:id", ctrl.getOne);

module.exports = router;

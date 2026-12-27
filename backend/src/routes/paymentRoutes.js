const express = require("express");
const {
  getAllPaymentsAdmin,
  getMyPayments,
  getOwnerPayments,
  handleCashfreeWebhook,
} = require("../controllers/paymentController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { ROLES } = require("../constants/roles");

const router = express.Router();

// Cashfree signed webhook (public endpoint verified via HMAC-SHA256 raw body)
router.post("/webhook", handleCashfreeWebhook);

router.use(protect);
router.get("/my", authorizeRoles(ROLES.TENANT), getMyPayments);
router.get("/owner", authorizeRoles(ROLES.OWNER), getOwnerPayments);
router.get("/admin", authorizeRoles(ROLES.ADMIN), getAllPaymentsAdmin);

module.exports = router;

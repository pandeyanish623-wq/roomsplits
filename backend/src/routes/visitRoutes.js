const express = require("express");
const {
  cancelVisit,
  createVisitAndOrder,
  getAllVisitsAdmin,
  getMyVisits,
  getOwnerVisits,
  respondToVisit,
  verifyVisitPayment,
} = require("../controllers/visitController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { validateRequest } = require("../middleware/validateMiddleware");
const { ROLES } = require("../constants/roles");
const {
  createVisitSchema,
  ownerVisitDecisionSchema,
  verifyVisitPaymentSchema,
} = require("../validators/visitValidator");

const router = express.Router();

router.use(protect);

// Tenant routes
router.post(
  "/",
  authorizeRoles(ROLES.TENANT),
  validateRequest(createVisitSchema),
  createVisitAndOrder
);
router.post(
  "/verify-payment",
  authorizeRoles(ROLES.TENANT),
  validateRequest(verifyVisitPaymentSchema),
  verifyVisitPayment
);
router.get("/my", authorizeRoles(ROLES.TENANT), getMyVisits);
router.patch("/:id/cancel", authorizeRoles(ROLES.TENANT), cancelVisit);

// Owner routes
router.get("/owner", authorizeRoles(ROLES.OWNER), getOwnerVisits);
router.patch(
  "/:id/respond",
  authorizeRoles(ROLES.OWNER),
  validateRequest(ownerVisitDecisionSchema),
  respondToVisit
);

// Admin route
router.get("/admin", authorizeRoles(ROLES.ADMIN), getAllVisitsAdmin);

module.exports = router;

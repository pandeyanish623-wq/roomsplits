const express = require("express");
const {
  acceptInvitationAndCreateOrder,
  createBookingRequest,
  declineInvitation,
  getMyBookings,
  getOwnerBookings,
  respondToBookingRequest,
  verifyBookingPayment,
} = require("../controllers/bookingController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { validateRequest } = require("../middleware/validateMiddleware");
const { ROLES } = require("../constants/roles");
const {
  createBookingRequestSchema,
  ownerBookingDecisionSchema,
  verifyBookingPaymentSchema,
} = require("../validators/bookingValidator");

const router = express.Router();

router.use(protect);

// Tenant routes
router.post(
  "/",
  authorizeRoles(ROLES.TENANT),
  validateRequest(createBookingRequestSchema),
  createBookingRequest
);
router.get("/my", authorizeRoles(ROLES.TENANT), getMyBookings);
router.post(
  "/invitations/:invitationId/accept",
  authorizeRoles(ROLES.TENANT),
  acceptInvitationAndCreateOrder
);
router.post(
  "/invitations/:invitationId/decline",
  authorizeRoles(ROLES.TENANT),
  declineInvitation
);
router.post(
  "/verify-payment",
  authorizeRoles(ROLES.TENANT),
  validateRequest(verifyBookingPaymentSchema),
  verifyBookingPayment
);

// Owner routes
router.get("/owner", authorizeRoles(ROLES.OWNER), getOwnerBookings);
router.patch(
  "/:id/respond",
  authorizeRoles(ROLES.OWNER),
  validateRequest(ownerBookingDecisionSchema),
  respondToBookingRequest
);

module.exports = router;

const express = require("express");
const {
  getAuditLogs,
  getDashboardStats,
  getOwnerKycFile,
  getPropertyDetailsForAdmin,
  getPropertyDocumentFile,
  getPropertyDocumentsForAdmin,
  listOwnerKycs,
  listPropertiesForAdmin,
  listUsers,
  reviewOwnerKyc,
  reviewProperty,
  toggleUserSuspension,
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { ROLES } = require("../constants/roles");

const router = express.Router();

router.use(protect, authorizeRoles(ROLES.ADMIN));

router.get("/stats", getDashboardStats);
router.get("/users", listUsers);
router.patch("/users/:id/suspend", toggleUserSuspension);
router.get("/kyc", listOwnerKycs);
router.get("/kyc/:id/file/:field", getOwnerKycFile);
router.patch("/kyc/:id/review", reviewOwnerKyc);
router.get("/properties", listPropertiesForAdmin);
router.get("/properties/documents/:docId/file", getPropertyDocumentFile);
router.get("/properties/:id", getPropertyDetailsForAdmin);
router.get("/properties/:id/documents", getPropertyDocumentsForAdmin);
router.patch("/properties/:id/review", reviewProperty);
router.get("/audit-logs", getAuditLogs);

module.exports = router;

const express = require("express");
const {
  getMyProperties,
  getOwnerKyc,
  getOwnerTerms,
  submitOwnerKyc,
  submitProperty,
} = require("../controllers/ownerController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { validateRequest } = require("../middleware/validateMiddleware");
const { upload } = require("../middleware/uploadMiddleware");
const { ROLES } = require("../constants/roles");
const {
  createPropertySchema,
  ownerKycSchema,
} = require("../validators/propertyValidator");

const router = express.Router();

// Publicly readable Owner T&C (exact 15-section Appendix A)
router.get("/terms", getOwnerTerms);

// Protected Owner routes
router.use(protect, authorizeRoles(ROLES.OWNER));

router.get("/kyc", getOwnerKyc);
router.post(
  "/kyc",
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "aadhaarPhoto", maxCount: 1 },
    { name: "panPhoto", maxCount: 1 },
  ]),
  validateRequest(ownerKycSchema),
  submitOwnerKyc
);

router.get("/properties", getMyProperties);
router.post(
  "/properties",
  upload.fields([
    { name: "propertyPhotos", maxCount: 8 },
    { name: "ownershipDocs", maxCount: 4 },
  ]),
  validateRequest(createPropertySchema),
  submitProperty
);

module.exports = router;

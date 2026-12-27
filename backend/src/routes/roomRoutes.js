const express = require("express");
const {
  createRoom,
  getOwnerPropertyRooms,
  updateRoom,
} = require("../controllers/roomController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { validateRequest } = require("../middleware/validateMiddleware");
const { ROLES } = require("../constants/roles");
const {
  createRoomSchema,
  updateRoomSchema,
} = require("../validators/bookingValidator");

const router = express.Router();

router.use(protect, authorizeRoles(ROLES.OWNER));

router.get("/property/:propertyId", getOwnerPropertyRooms);
router.post("/", validateRequest(createRoomSchema), createRoom);
router.patch("/:id", validateRequest(updateRoomSchema), updateRoom);

module.exports = router;

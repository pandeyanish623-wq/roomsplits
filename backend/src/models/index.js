const User = require("./userModel");
const OwnerVerification = require("./ownerVerificationModel");
const Property = require("./propertyModel");
const Room = require("./roomModel");
const Bed = require("./bedModel");
const PropertyDocument = require("./propertyDocumentModel");
const TermsAcceptance = require("./termsAcceptanceModel");
const Visit = require("./visitModel");
const BookingRequest = require("./bookingRequestModel");
const BookingInvitation = require("./bookingInvitationModel");
const Payment = require("./paymentModel");
const Notification = require("./notificationModel");
const AuditLog = require("./auditLogModel");

module.exports = {
  User,
  OwnerVerification,
  Property,
  Room,
  Bed,
  PropertyDocument,
  TermsAcceptance,
  Visit,
  BookingRequest,
  BookingInvitation,
  Payment,
  Notification,
  AuditLog,
};

const VERIFICATION_STATUS = Object.freeze({
  UNVERIFIED: "Unverified",
  PENDING: "Pending",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
  CORRECTION_REQUIRED: "Correction Required",
  SUSPENDED: "Suspended",
});

const LISTING_STATUS = Object.freeze({
  DRAFT: "Draft",
  PENDING_REVIEW: "Pending Review",
  PUBLISHED: "Published",
  PAUSED: "Paused",
  REJECTED: "Rejected",
});

const PROPERTY_CATEGORY = Object.freeze({
  PG: "PG",
  HOSTEL: "Hostel",
});

const OCCUPANCY_CATEGORY = Object.freeze({
  BOYS: "Boys",
  GIRLS: "Girls",
  CO_ED: "Co-ed",
});

const BED_STATUS = Object.freeze({
  AVAILABLE: "Available",
  RESERVED: "Reserved",
  OCCUPIED: "Occupied",
  MAINTENANCE: "Maintenance",
});

const VISIT_STATUS = Object.freeze({
  AWAITING_PAYMENT: "Awaiting Payment",
  PAYMENT_PENDING: "Payment Pending",
  PAYMENT_FAILED: "Payment Failed",
  PENDING_OWNER_APPROVAL: "Pending Owner Approval",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
  RESCHEDULE_REQUESTED: "Reschedule Requested",
  COMPLETED: "Completed",
  NO_SHOW: "No-show",
});

const BOOKING_STATUS = Object.freeze({
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  PENDING_OWNER_REVIEW: "Pending Owner Review",
  INVITATION_SENT: "Invitation Sent",
  ACCEPTED_BY_TENANT: "Accepted by Tenant",
  PAYMENT_PENDING: "Payment Pending",
  CONFIRMED: "Confirmed",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
  CANCELLED: "Cancelled",
});

const INVITATION_STATUS = Object.freeze({
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  EXPIRED: "Expired",
  CANCELLED: "Cancelled",
});

const PAYMENT_PURPOSE = Object.freeze({
  VISIT_FEE: "VISIT_FEE",
  BOOKING_INITIAL_PAYMENT: "BOOKING_INITIAL_PAYMENT",
});

const PAYMENT_STATUS = Object.freeze({
  CREATED: "CREATED",
  PENDING: "PENDING",
  PAID: "PAID",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
  CANCELLED: "CANCELLED",
});

module.exports = {
  VERIFICATION_STATUS,
  LISTING_STATUS,
  PROPERTY_CATEGORY,
  OCCUPANCY_CATEGORY,
  BED_STATUS,
  VISIT_STATUS,
  BOOKING_STATUS,
  INVITATION_STATUS,
  PAYMENT_PURPOSE,
  PAYMENT_STATUS,
};

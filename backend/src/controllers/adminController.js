const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const {
  AuditLog,
  Notification,
  OwnerVerification,
  Property,
  PropertyDocument,
  Room,
  TermsAcceptance,
  User,
} = require("../models");
const { cloudinary } = require("../config/cloudinary");
const ApiResponse = require("../utils/ApiResponse");
const { MESSAGES } = require("../constants/messages");
const { ROLES } = require("../constants/roles");
const { LISTING_STATUS, VERIFICATION_STATUS } = require("../constants/status");
const { sendEmail } = require("../utils/sendEmail");

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalTenants,
      totalOwners,
      pendingKycs,
      pendingProperties,
      publishedProperties,
    ] = await Promise.all([
      User.countDocuments({ role: ROLES.TENANT }),
      User.countDocuments({ role: ROLES.OWNER }),
      OwnerVerification.countDocuments({ status: VERIFICATION_STATUS.PENDING }),
      Property.countDocuments({
        verificationStatus: VERIFICATION_STATUS.PENDING,
      }),
      Property.countDocuments({ listingStatus: LISTING_STATUS.PUBLISHED }),
    ]);

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          totalTenants,
          totalOwners,
          pendingKycs,
          pendingProperties,
          publishedProperties,
        },
        "Admin dashboard stats fetched."
      )
    );
  } catch (error) {
    console.error("Admin stats error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const listUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-passwordHash -emailOtpHash -resetPasswordTokenHash")
      .sort({ createdAt: -1 })
      .limit(100);

    return res
      .status(200)
      .json(new ApiResponse(200, { users }, "Users fetched."));
  } catch (error) {
    console.error("Admin list users error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const toggleUserSuspension = async (req, res) => {
  try {
    const { id } = req.params;
    const { isSuspended, reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid user ID." });
    }

    const user = await User.findById(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    if (user.role === ROLES.ADMIN) {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be suspended via this endpoint.",
      });
    }

    user.isSuspended = Boolean(isSuspended);
    user.suspensionReason = user.isSuspended ? reason || "Policy violation" : null;
    await user.save();

    await AuditLog.create({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: user.isSuspended ? "USER_SUSPENDED" : "USER_UNSUSPENDED",
      targetModel: "User",
      targetId: user._id,
      summary: `${user.email} was ${user.isSuspended ? "suspended" : "unsuspended"} by Admin.`,
      metadata: { reason: user.suspensionReason },
      ipAddress: req.ip,
    });

    return res
      .status(200)
      .json(new ApiResponse(200, { user }, "User suspension status updated."));
  } catch (error) {
    console.error("Toggle user suspension error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const listOwnerKycs = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const kycs = await OwnerVerification.find(filter)
      .populate("ownerId", "fullName email phone isSuspended")
      .sort({ createdAt: -1 });

    return res
      .status(200)
      .json(new ApiResponse(200, { kycs }, "Owner KYCs fetched."));
  } catch (error) {
    console.error("Admin list KYCs error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const reviewOwnerKyc = async (req, res) => {
  try {
    const { id } = req.params;
    const { decision, remarks } = req.body;

    const allowedDecisions = [
      VERIFICATION_STATUS.VERIFIED,
      VERIFICATION_STATUS.REJECTED,
      VERIFICATION_STATUS.CORRECTION_REQUIRED,
    ];
    if (!allowedDecisions.includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be Verified, Rejected, or Correction Required.",
      });
    }

    const kyc = await OwnerVerification.findById(id).populate(
      "ownerId",
      "fullName email"
    );
    if (!kyc) {
      return res
        .status(404)
        .json({ success: false, message: "KYC record not found." });
    }

    kyc.status = decision;
    kyc.reviewedBy = req.user._id;
    kyc.reviewedAt = new Date();
    kyc.reviewRemarks = remarks || null;
    await kyc.save();

    await AuditLog.create({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: `OWNER_KYC_${decision.toUpperCase().replace(/\s+/g, "_")}`,
      targetModel: "OwnerVerification",
      targetId: kyc._id,
      summary: `Owner KYC for ${kyc.ownerId?.email} marked ${decision}.`,
      metadata: { remarks },
      ipAddress: req.ip,
    });

    if (kyc.ownerId?._id) {
      await Notification.create({
        userId: kyc.ownerId._id,
        role: ROLES.OWNER,
        title: `KYC Status: ${decision}`,
        message: remarks
          ? `Your KYC review status is ${decision}. Remarks: ${remarks}`
          : `Your KYC review status has been updated to ${decision}.`,
        type: "KYC_REVIEW",
        relatedEntityType: "OwnerVerification",
        relatedEntityId: kyc._id,
        actionUrl: "/owner/kyc",
      });

      await sendEmail({
        to: kyc.ownerId.email,
        subject: `RoomSplits Owner KYC Update — ${decision}`,
        text: `Hi ${kyc.ownerId.fullName},\n\nYour Owner KYC status is now: ${decision}.\n${remarks ? `Remarks: ${remarks}\n` : ""}`,
      });
    }

    return res
      .status(200)
      .json(new ApiResponse(200, { kyc }, `Owner KYC marked ${decision}.`));
  } catch (error) {
    console.error("Review owner KYC error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const serveUploadedAsset = (res, { publicId, url, resourceType = "image" }) => {
  if (publicId && publicId.startsWith("local:")) {
    const relPath = publicId.slice("local:".length);
    const uploadsRoot = path.resolve(process.cwd(), "uploads");
    const targetPath = path.resolve(uploadsRoot, relPath);
    if (!targetPath.startsWith(uploadsRoot + path.sep)) {
      return res.status(400).json({ success: false, message: "Invalid file path." });
    }
    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ success: false, message: "File not found." });
    }
    return res.sendFile(targetPath);
  }

  if (publicId && process.env.CLOUDINARY_CLOUD_NAME) {
    const signedUrl = cloudinary.url(publicId, {
      type: "authenticated",
      sign_url: true,
      secure: true,
      resource_type: resourceType || "auto",
    });
    return res.redirect(signedUrl);
  }

  if (url) {
    return res.redirect(url);
  }

  return res.status(404).json({ success: false, message: "File not available." });
};

const getOwnerKycFile = async (req, res) => {
  try {
    const { id, field } = req.params;
    const allowedFields = ["profilePhoto", "aadhaarPhoto", "panPhoto"];
    if (!mongoose.Types.ObjectId.isValid(id) || !allowedFields.includes(field)) {
      return res.status(400).json({ success: false, message: "Invalid KYC file request." });
    }

    const kyc = await OwnerVerification.findById(id);
    if (!kyc || !kyc[field]?.publicId) {
      return res.status(404).json({ success: false, message: "KYC document not found." });
    }

    return serveUploadedAsset(res, {
      publicId: kyc[field].publicId,
      url: kyc[field].url,
    });
  } catch (error) {
    console.error("Get owner KYC file error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const listPropertiesForAdmin = async (req, res) => {
  try {
    const { verificationStatus } = req.query;
    const filter = verificationStatus ? { verificationStatus } : {};

    const properties = await Property.find(filter)
      .populate("ownerId", "fullName email")
      .sort({ createdAt: -1 });

    return res
      .status(200)
      .json(new ApiResponse(200, { properties }, "Admin properties fetched."));
  } catch (error) {
    console.error("Admin list properties error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getPropertyDetailsForAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid property ID." });
    }

    const property = await Property.findById(id).populate(
      "ownerId",
      "fullName email phone isSuspended"
    );
    if (!property) {
      return res
        .status(404)
        .json({ success: false, message: "Property not found." });
    }

    const [rooms, documents, termsAcceptance] = await Promise.all([
      Room.find({ propertyId: id }).sort({ monthlyRent: 1 }),
      PropertyDocument.find({ propertyId: id }).select("+storagePublicId"),
      TermsAcceptance.findOne({ propertyId: id }).sort({ acceptedAt: -1 }),
    ]);

    return res.status(200).json(
      new ApiResponse(
        200,
        { property, rooms, documents, termsAcceptance },
        "Property details fetched."
      )
    );
  } catch (error) {
    console.error("Admin get property details error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getPropertyDocumentFile = async (req, res) => {
  try {
    const { docId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(docId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid document ID." });
    }

    const doc = await PropertyDocument.findById(docId).select("+storagePublicId");
    if (!doc) {
      return res
        .status(404)
        .json({ success: false, message: "Document not found." });
    }

    return serveUploadedAsset(res, {
      publicId: doc.storagePublicId,
      resourceType: doc.resourceType,
    });
  } catch (error) {
    console.error("Get property document file error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getPropertyDocumentsForAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid property ID." });
    }

    const documents = await PropertyDocument.find({ propertyId: id }).select(
      "+storagePublicId"
    );

    await AuditLog.create({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: "ADMIN_VIEWED_PROPERTY_DOCUMENTS",
      targetModel: "Property",
      targetId: id,
      summary: `Admin viewed private ownership documents for property ${id}.`,
      ipAddress: req.ip,
    });

    return res
      .status(200)
      .json(new ApiResponse(200, { documents }, "Property documents fetched."));
  } catch (error) {
    console.error("Get property documents error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const reviewProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const { decision, remarks } = req.body;

    const allowedDecisions = [
      VERIFICATION_STATUS.VERIFIED,
      VERIFICATION_STATUS.REJECTED,
      VERIFICATION_STATUS.CORRECTION_REQUIRED,
    ];
    if (!allowedDecisions.includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be Verified, Rejected, or Correction Required.",
      });
    }

    const property = await Property.findById(id).populate(
      "ownerId",
      "fullName email"
    );
    if (!property) {
      return res
        .status(404)
        .json({ success: false, message: "Property not found." });
    }

    // Enforce PRD rule: property cannot be published until Owner KYC is Verified
    if (decision === VERIFICATION_STATUS.VERIFIED) {
      const ownerKyc = await OwnerVerification.findOne({
        ownerId: property.ownerId._id,
      });
      if (!ownerKyc || ownerKyc.status !== VERIFICATION_STATUS.VERIFIED) {
        return res.status(400).json({
          success: false,
          message:
            "Owner KYC must be Verified before approving and publishing this property.",
        });
      }
      property.verificationStatus = VERIFICATION_STATUS.VERIFIED;
      property.listingStatus = LISTING_STATUS.PUBLISHED;
      property.publishedAt = new Date();
    } else if (decision === VERIFICATION_STATUS.REJECTED) {
      property.verificationStatus = VERIFICATION_STATUS.REJECTED;
      property.listingStatus = LISTING_STATUS.REJECTED;
    } else {
      property.verificationStatus = VERIFICATION_STATUS.CORRECTION_REQUIRED;
      property.listingStatus = LISTING_STATUS.DRAFT;
    }

    property.reviewedBy = req.user._id;
    property.reviewedAt = new Date();
    property.reviewRemarks = remarks || null;
    await property.save();

    await AuditLog.create({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: `PROPERTY_${decision.toUpperCase().replace(/\s+/g, "_")}`,
      targetModel: "Property",
      targetId: property._id,
      summary: `Property "${property.name}" marked ${decision}.`,
      metadata: { remarks, listingStatus: property.listingStatus },
      ipAddress: req.ip,
    });

    if (property.ownerId?._id) {
      await Notification.create({
        userId: property.ownerId._id,
        role: ROLES.OWNER,
        title: `Property ${decision}: ${property.name}`,
        message: remarks
          ? `Your property "${property.name}" status is ${decision}. Remarks: ${remarks}`
          : `Your property "${property.name}" status is now ${decision}.`,
        type: "PROPERTY_REVIEW",
        relatedEntityType: "Property",
        relatedEntityId: property._id,
        actionUrl: "/owner/dashboard",
      });

      await sendEmail({
        to: property.ownerId.email,
        subject: `RoomSplits Property Update — ${property.name} (${decision})`,
        text: `Hi ${property.ownerId.fullName},\n\nYour property "${property.name}" has been marked ${decision}.\n${remarks ? `Remarks: ${remarks}\n` : ""}`,
      });
    }

    return res
      .status(200)
      .json(
        new ApiResponse(200, { property }, `Property marked ${decision}.`)
      );
  } catch (error) {
    console.error("Review property error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate("actorId", "fullName email role")
      .sort({ createdAt: -1 })
      .limit(100);

    return res
      .status(200)
      .json(new ApiResponse(200, { logs }, "Audit logs fetched."));
  } catch (error) {
    console.error("Get audit logs error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

module.exports = {
  getDashboardStats,
  listUsers,
  toggleUserSuspension,
  listOwnerKycs,
  getOwnerKycFile,
  reviewOwnerKyc,
  listPropertiesForAdmin,
  getPropertyDetailsForAdmin,
  getPropertyDocumentFile,
  getPropertyDocumentsForAdmin,
  reviewProperty,
  getAuditLogs,
};

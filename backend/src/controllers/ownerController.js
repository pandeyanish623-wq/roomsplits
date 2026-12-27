const crypto = require("crypto");
const {
  AuditLog,
  OwnerVerification,
  Property,
  PropertyDocument,
  Room,
  TermsAcceptance,
} = require("../models");
const ApiResponse = require("../utils/ApiResponse");
const { MESSAGES } = require("../constants/messages");
const {
  OWNER_TERMS_LAST_UPDATED,
  OWNER_TERMS_SECTIONS,
  OWNER_TERMS_VERSION,
} = require("../constants/ownerTerms");
const { uploadAsset } = require("../config/cloudinary");
const { LISTING_STATUS, VERIFICATION_STATUS } = require("../constants/status");
const { sendPropertySubmissionAcknowledgement } = require("../utils/sendEmail");

const maskPan = (pan) => {
  if (!pan || pan.length < 10) return null;
  return `${pan.slice(0, 2)}XXXX${pan.slice(6)}`;
};

const maskAccountNumber = (acc) => {
  if (!acc) return null;
  const clean = String(acc).trim();
  if (clean.length <= 4) return clean;
  return `${"X".repeat(clean.length - 4)}${clean.slice(-4)}`;
};

const getOwnerTerms = async (req, res) => {
  try {
    return res.status(200).json(
      new ApiResponse(
        200,
        {
          version: OWNER_TERMS_VERSION,
          lastUpdated: OWNER_TERMS_LAST_UPDATED,
          sections: OWNER_TERMS_SECTIONS,
        },
        "Owner Terms & Conditions fetched."
      )
    );
  } catch (error) {
    console.error("Get owner terms error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getOwnerKyc = async (req, res) => {
  try {
    const kyc = await OwnerVerification.findOne({ ownerId: req.user._id });
    return res
      .status(200)
      .json(new ApiResponse(200, { kyc }, "Owner KYC status fetched."));
  } catch (error) {
    console.error("Get owner KYC error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const submitOwnerKyc = async (req, res) => {
  try {
    const profilePhotoFile = req.files?.profilePhoto?.[0] || req.file;
    const aadhaarPhotoFile = req.files?.aadhaarPhoto?.[0];
    const panPhotoFile = req.files?.panPhoto?.[0];

    if (!profilePhotoFile) {
      return res.status(400).json({
        success: false,
        message: "Owner profile photograph is required.",
      });
    }
    if (!aadhaarPhotoFile) {
      return res.status(400).json({
        success: false,
        message: "Aadhaar card photo is required.",
      });
    }
    if (!panPhotoFile) {
      return res.status(400).json({
        success: false,
        message: "PAN card photo is required.",
      });
    }

    const {
      legalName,
      contactPhone,
      line1,
      city,
      state,
      pinCode,
      panNumber,
      aadhaarLast4,
      accountHolderName,
      accountNumber,
      ifscCode,
    } = req.body;

    const [uploadedPhoto, uploadedAadhaar, uploadedPan] = await Promise.all([
      uploadAsset(profilePhotoFile.buffer, {
        folder: "owner-profiles",
        originalName: profilePhotoFile.originalname,
        isPrivate: false,
      }),
      uploadAsset(aadhaarPhotoFile.buffer, {
        folder: "kyc-documents",
        originalName: aadhaarPhotoFile.originalname,
        isPrivate: true,
      }),
      uploadAsset(panPhotoFile.buffer, {
        folder: "kyc-documents",
        originalName: panPhotoFile.originalname,
        isPrivate: true,
      }),
    ]);

    const payload = {
      ownerId: req.user._id,
      legalName,
      contactPhone,
      address: { line1, city, state, pinCode },
      panMasked: maskPan(panNumber),
      panVerificationRef: `PAN-${crypto.createHash("sha256").update(panNumber).digest("hex").slice(0, 12)}`,
      aadhaarLast4,
      aadhaarVerificationRef: `AADHAAR-LAST4-${aadhaarLast4}`,
      bankDetails: {
        accountHolderName: accountHolderName || null,
        accountNumberMasked: maskAccountNumber(accountNumber),
        ifscCode: ifscCode || null,
      },
      profilePhoto: {
        url: uploadedPhoto.url,
        publicId: uploadedPhoto.publicId,
      },
      aadhaarPhoto: {
        url: uploadedAadhaar.url,
        publicId: uploadedAadhaar.publicId,
      },
      panPhoto: {
        url: uploadedPan.url,
        publicId: uploadedPan.publicId,
      },
      status: VERIFICATION_STATUS.PENDING,
      reviewedBy: null,
      reviewedAt: null,
      reviewRemarks: null,
    };

    const kyc = await OwnerVerification.findOneAndUpdate(
      { ownerId: req.user._id },
      payload,
      { new: true, upsert: true, runValidators: true }
    );

    await AuditLog.create({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: "OWNER_KYC_SUBMITTED",
      targetModel: "OwnerVerification",
      targetId: kyc._id,
      summary: `Owner ${req.user.email} submitted KYC for review.`,
      ipAddress: req.ip,
    });

    return res
      .status(201)
      .json(new ApiResponse(201, { kyc }, "Owner KYC submitted for Admin review."));
  } catch (error) {
    console.error("Submit owner KYC error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const submitProperty = async (req, res) => {
  try {
    // Enforce rule: Owner KYC must be approved (Verified) before adding a property
    const kyc = await OwnerVerification.findOne({ ownerId: req.user._id });
    if (!kyc || kyc.status !== VERIFICATION_STATUS.VERIFIED) {
      return res.status(403).json({
        success: false,
        message: "Your Owner KYC must be approved by Admin before you can add a property.",
      });
    }

    const ownershipFiles = req.files?.ownershipDocs || [];
    const propertyPhotoFiles = req.files?.propertyPhotos || [];

    if (ownershipFiles.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one ownership or authorization document is required.",
      });
    }

    const {
      name,
      category,
      description,
      occupancyCategory,
      line1,
      line2,
      landmark,
      locality,
      city,
      state,
      pinCode,
      longitude,
      latitude,
      amenities,
      foodAvailable,
      foodPlanType,
      foodMonthlyCharge,
      visitorPolicy,
      gateTiming,
      roomType,
      totalBeds,
      availableBeds,
      monthlyRent,
      securityDeposit,
      hasAttachedBathroom,
      isAc,
      isFurnished,
      documentType,
    } = req.body;

    const parsedAmenities = Array.isArray(amenities)
      ? amenities
      : typeof amenities === "string" && amenities.trim()
      ? amenities.split(",").map((a) => a.trim()).filter(Boolean)
      : [];

    const uploadedPhotos = [];
    for (const file of propertyPhotoFiles) {
      const asset = await uploadAsset(file.buffer, {
        folder: "property-photos",
        originalName: file.originalname,
        isPrivate: false,
      });
      uploadedPhotos.push({
        url: asset.url,
        publicId: asset.publicId,
        category: "Room",
      });
    }

    const property = await Property.create({
      ownerId: req.user._id,
      name,
      category,
      description,
      occupancyCategory,
      address: {
        line1,
        line2: line2 || "",
        landmark: landmark || "",
        locality,
        city,
        state,
        pinCode,
      },
      location: {
        type: "Point",
        coordinates: [Number(longitude), Number(latitude)],
      },
      photos: uploadedPhotos,
      amenities: parsedAmenities,
      food: {
        available: Boolean(foodAvailable),
        planType: foodPlanType || "",
        monthlyCharge: Number(foodMonthlyCharge || 0),
      },
      rules: {
        visitorPolicy: visitorPolicy || "",
        gateTiming: gateTiming || "",
      },
      minRent: Number(monthlyRent),
      maxRent: Number(monthlyRent),
      totalAvailableBeds: Number(availableBeds),
      verificationStatus: VERIFICATION_STATUS.PENDING,
      listingStatus: LISTING_STATUS.PENDING_REVIEW,
    });

    const room = await Room.create({
      propertyId: property._id,
      ownerId: req.user._id,
      roomType,
      totalBeds: Number(totalBeds),
      availableBeds: Number(availableBeds),
      monthlyRent: Number(monthlyRent),
      securityDeposit: Number(securityDeposit || 0),
      hasAttachedBathroom: Boolean(hasAttachedBathroom),
      isAc: Boolean(isAc),
      isFurnished: Boolean(isFurnished),
    });

    for (const docFile of ownershipFiles) {
      const privateAsset = await uploadAsset(docFile.buffer, {
        folder: "property-documents",
        originalName: docFile.originalname,
        isPrivate: true,
      });
      await PropertyDocument.create({
        propertyId: property._id,
        ownerId: req.user._id,
        documentType: documentType || "Ownership Deed",
        fileName: docFile.originalname,
        storagePublicId: privateAsset.publicId,
        resourceType: privateAsset.resourceType,
        verificationStatus: VERIFICATION_STATUS.PENDING,
      });
    }

    const submissionReference = `RS-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const termsAcceptance = await TermsAcceptance.create({
      ownerId: req.user._id,
      propertyId: property._id,
      termsVersion: OWNER_TERMS_VERSION,
      accepted: true,
      acceptedAt: new Date(),
      submissionReference,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
    });

    await AuditLog.create({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: "PROPERTY_SUBMITTED",
      targetModel: "Property",
      targetId: property._id,
      summary: `Property "${property.name}" submitted with Terms acceptance (${submissionReference}).`,
      ipAddress: req.ip,
    });

    // Send acknowledgement email without PAN, Aadhaar, bank, or ownership docs
    await sendPropertySubmissionAcknowledgement({
      to: req.user.email,
      ownerName: req.user.fullName,
      ownerPhotoUrl: kyc.profilePhoto?.url,
      propertyName: property.name,
      category: property.category,
      city: property.address.city,
      locality: property.address.locality,
      termsVersion: OWNER_TERMS_VERSION,
      acceptedAt: termsAcceptance.acceptedAt,
      submissionReference,
    });

    return res.status(201).json(
      new ApiResponse(
        201,
        {
          property,
          room,
          submissionReference,
          termsVersion: OWNER_TERMS_VERSION,
        },
        "Property submitted for Admin review. An acknowledgement email has been sent."
      )
    );
  } catch (error) {
    console.error("Submit property error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ ownerId: req.user._id }).sort({
      createdAt: -1,
    });
    return res
      .status(200)
      .json(new ApiResponse(200, { properties }, "Owner properties fetched."));
  } catch (error) {
    console.error("Get my properties error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

module.exports = {
  getOwnerTerms,
  getOwnerKyc,
  submitOwnerKyc,
  submitProperty,
  getMyProperties,
};

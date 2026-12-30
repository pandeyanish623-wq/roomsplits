import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Button from "../../components/ui/Button";
import {
  getFriendlyErrorMessage,
  validateUploadFiles,
} from "../../utils/security";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const DOC_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export default function OwnerKycPage() {
  const navigate = useNavigate();
  const [existingKyc, setExistingKyc] = useState(null);
  const [form, setForm] = useState({
    legalName: "",
    contactPhone: "",
    line1: "",
    city: "",
    state: "",
    pinCode: "",
    panNumber: "",
    aadhaarLast4: "",
    accountHolderName: "",
    accountNumber: "",
    ifscCode: "",
  });
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [aadhaarPhoto, setAadhaarPhoto] = useState(null);
  const [panPhoto, setPanPhoto] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get("/owner/kyc")
      .then((res) => {
        const kyc = res.data?.data?.kyc;
        if (!kyc) return;
        setExistingKyc(kyc);
        setForm((prev) => ({
          ...prev,
          legalName: kyc.legalName || "",
          contactPhone: kyc.contactPhone || "",
          line1: kyc.address?.line1 || "",
          city: kyc.address?.city || "",
          state: kyc.address?.state || "",
          pinCode: kyc.address?.pinCode || "",
          aadhaarLast4: kyc.aadhaarLast4 || "",
          accountHolderName: kyc.bankDetails?.accountHolderName || "",
          ifscCode: kyc.bankDetails?.ifscCode || "",
        }));
      })
      .catch(() => {});
  }, []);

  const handleSingleFileChange = (fileList, allowedTypes, label, setter) => {
    setError("");
    const file = fileList?.[0] || null;
    if (!file) {
      setter(null);
      return;
    }
    const check = validateUploadFiles([file], {
      allowedTypes,
      maxCount: 1,
      label,
    });
    if (!check.ok) {
      setter(null);
      setError(check.error);
      return;
    }
    setter(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const legalName = form.legalName.trim();
    const phoneDigits = form.contactPhone.replace(/[\s()-]/g, "").trim();
    const line1 = form.line1.trim();
    const city = form.city.trim();
    const state = form.state.trim();
    const pinCode = form.pinCode.trim();
    const panNumber = form.panNumber.trim().toUpperCase();
    const aadhaarLast4 = form.aadhaarLast4.trim();
    const accountNumber = form.accountNumber.trim();

    if (legalName.length < 2) {
      setError("Full legal name must be at least 2 characters.");
      return;
    }
    if (!/^\+?\d{10,15}$/.test(phoneDigits)) {
      setError("Please enter a valid 10 to 15 digit contact phone number.");
      return;
    }
    if (line1.length < 3 || city.length < 2 || state.length < 2) {
      setError("Please provide your complete address, city, and state.");
      return;
    }
    if (!/^\d{6}$/.test(pinCode)) {
      setError("PIN code must be a valid 6-digit Indian postal code.");
      return;
    }
    if (!PAN_REGEX.test(panNumber)) {
      setError("PAN number must be 10 characters in the format ABCDE1234F.");
      return;
    }
    if (!/^\d{4}$/.test(aadhaarLast4)) {
      setError("Aadhaar last 4 digits must be exactly 4 numbers.");
      return;
    }
    if (accountNumber && (accountNumber.length < 6 || accountNumber.length > 24)) {
      setError("Bank account number must be between 6 and 24 characters.");
      return;
    }

    if (!profilePhoto) {
      setError("Please upload your profile photograph.");
      return;
    }
    if (!aadhaarPhoto) {
      setError("Please upload your Aadhaar card photo.");
      return;
    }
    if (!panPhoto) {
      setError("Please upload your PAN card photo.");
      return;
    }

    const checks = [
      validateUploadFiles([profilePhoto], {
        allowedTypes: IMAGE_TYPES,
        maxCount: 1,
        label: "Profile photo",
      }),
      validateUploadFiles([aadhaarPhoto], {
        allowedTypes: DOC_TYPES,
        maxCount: 1,
        label: "Aadhaar card",
      }),
      validateUploadFiles([panPhoto], {
        allowedTypes: DOC_TYPES,
        maxCount: 1,
        label: "PAN card",
      }),
    ];
    const failed = checks.find((c) => !c.ok);
    if (failed) {
      setError(failed.error);
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("legalName", legalName);
      fd.append("contactPhone", phoneDigits);
      fd.append("line1", line1);
      fd.append("city", city);
      fd.append("state", state);
      fd.append("pinCode", pinCode);
      fd.append("panNumber", panNumber);
      fd.append("aadhaarLast4", aadhaarLast4);
      fd.append("accountHolderName", form.accountHolderName.trim());
      fd.append("accountNumber", accountNumber);
      fd.append("ifscCode", form.ifscCode.trim().toUpperCase());
      fd.append("profilePhoto", profilePhoto);
      fd.append("aadhaarPhoto", aadhaarPhoto);
      fd.append("panPhoto", panPhoto);

      await api.post("/owner/kyc", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate("/owner/dashboard");
    } catch (err) {
      setError(
        getFriendlyErrorMessage(
          err,
          "Failed to submit KYC. Please check your details."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xs sm:p-8">
      <h1 className="text-2xl font-bold text-[#590907]">
        Owner KYC Verification
      </h1>
      <p className="mt-1 text-sm text-[#6B5B58]">
        Complete your identity verification before listing a PG or Hostel. Only
        masked identifiers are stored.
      </p>

      {existingKyc && (
        <div className="mt-4 rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-4 py-3 text-xs text-[#2B1D1B] space-y-1">
          <p className="font-bold text-[#590907]">
            Current KYC Status: {existingKyc.status}
          </p>
          {existingKyc.panMasked && (
            <p className="text-[#6B5B58]">
              Stored PAN: <code>{existingKyc.panMasked}</code>
            </p>
          )}
          {(existingKyc.reviewRemarks || existingKyc.adminRemarks) && (
            <p className="text-[#5C4D4B]">
              Admin remarks: {existingKyc.reviewRemarks || existingKyc.adminRemarks}
            </p>
          )}
        </div>
      )}

      {error && (
        <div
          id="kyc-error"
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="kyc-legal-name" className="block text-xs font-semibold">
              Full Legal Name
            </label>
            <input
              id="kyc-legal-name"
              type="text"
              required
              maxLength={120}
              autoComplete="name"
              value={form.legalName}
              onChange={(e) => setForm({ ...form, legalName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="kyc-contact-phone" className="block text-xs font-semibold">
              Contact Phone
            </label>
            <input
              id="kyc-contact-phone"
              type="tel"
              required
              maxLength={24}
              autoComplete="tel"
              value={form.contactPhone}
              onChange={(e) =>
                setForm({ ...form, contactPhone: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="kyc-line1" className="block text-xs font-semibold">
            Address Line 1
          </label>
          <input
            id="kyc-line1"
            type="text"
            required
            maxLength={200}
            autoComplete="street-address"
            value={form.line1}
            onChange={(e) => setForm({ ...form, line1: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="kyc-city" className="block text-xs font-semibold">
              City
            </label>
            <input
              id="kyc-city"
              type="text"
              required
              maxLength={80}
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="kyc-state" className="block text-xs font-semibold">
              State
            </label>
            <input
              id="kyc-state"
              type="text"
              required
              maxLength={80}
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="kyc-pin-code" className="block text-xs font-semibold">
              PIN Code
            </label>
            <input
              id="kyc-pin-code"
              type="text"
              inputMode="numeric"
              required
              maxLength={6}
              value={form.pinCode}
              onChange={(e) =>
                setForm({
                  ...form,
                  pinCode: e.target.value.replace(/\D/g, "").slice(0, 6),
                })
              }
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="kyc-pan" className="block text-xs font-semibold">
              PAN Number (e.g. ABCDE1234F)
            </label>
            <input
              id="kyc-pan"
              type="text"
              required
              maxLength={10}
              value={form.panNumber}
              onChange={(e) =>
                setForm({ ...form, panNumber: e.target.value.toUpperCase() })
              }
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm uppercase"
            />
          </div>
          <div>
            <label htmlFor="kyc-aadhaar" className="block text-xs font-semibold">
              Aadhaar Last 4 Digits
            </label>
            <input
              id="kyc-aadhaar"
              type="text"
              inputMode="numeric"
              required
              maxLength={4}
              value={form.aadhaarLast4}
              onChange={(e) =>
                setForm({
                  ...form,
                  aadhaarLast4: e.target.value.replace(/\D/g, "").slice(0, 4),
                })
              }
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="kyc-account-holder" className="block text-xs font-semibold">
              Account Holder Name
            </label>
            <input
              id="kyc-account-holder"
              type="text"
              maxLength={120}
              value={form.accountHolderName}
              onChange={(e) =>
                setForm({ ...form, accountHolderName: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="kyc-account-number" className="block text-xs font-semibold">
              Bank Account Number
            </label>
            <input
              id="kyc-account-number"
              type="text"
              maxLength={24}
              value={form.accountNumber}
              onChange={(e) =>
                setForm({ ...form, accountNumber: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="kyc-ifsc" className="block text-xs font-semibold">
              IFSC Code
            </label>
            <input
              id="kyc-ifsc"
              type="text"
              maxLength={11}
              value={form.ifscCode}
              onChange={(e) =>
                setForm({ ...form, ifscCode: e.target.value.toUpperCase() })
              }
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm uppercase"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="kyc-profile-photo" className="block text-xs font-semibold">
              Owner Profile Photo (JPEG/PNG, max 5 MB)
            </label>
            <input
              id="kyc-profile-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required
              onChange={(e) =>
                handleSingleFileChange(
                  e.target.files,
                  IMAGE_TYPES,
                  "Profile photo",
                  setProfilePhoto
                )
              }
              className="mt-1 block w-full text-xs text-[#6B5B58] file:mr-2 file:rounded-lg file:border-0 file:bg-[#E8D2B5] file:px-3 file:py-1.5 file:font-semibold file:text-[#590907]"
            />
          </div>
          <div>
            <label htmlFor="kyc-aadhaar-photo" className="block text-xs font-semibold">
              Aadhaar Card Photo (Image/PDF, max 5 MB)
            </label>
            <input
              id="kyc-aadhaar-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              required
              onChange={(e) =>
                handleSingleFileChange(
                  e.target.files,
                  DOC_TYPES,
                  "Aadhaar card",
                  setAadhaarPhoto
                )
              }
              className="mt-1 block w-full text-xs text-[#6B5B58] file:mr-2 file:rounded-lg file:border-0 file:bg-[#E8D2B5] file:px-3 file:py-1.5 file:font-semibold file:text-[#590907]"
            />
          </div>
          <div>
            <label htmlFor="kyc-pan-photo" className="block text-xs font-semibold">
              PAN Card Photo (Image/PDF, max 5 MB)
            </label>
            <input
              id="kyc-pan-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              required
              onChange={(e) =>
                handleSingleFileChange(
                  e.target.files,
                  DOC_TYPES,
                  "PAN card",
                  setPanPhoto
                )
              }
              className="mt-1 block w-full text-xs text-[#6B5B58] file:mr-2 file:rounded-lg file:border-0 file:bg-[#E8D2B5] file:px-3 file:py-1.5 file:font-semibold file:text-[#590907]"
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={submitting}
          className="w-full"
        >
          {submitting ? "Submitting KYC..." : "Submit KYC & Continue"}
        </Button>
      </form>
    </div>
  );
}

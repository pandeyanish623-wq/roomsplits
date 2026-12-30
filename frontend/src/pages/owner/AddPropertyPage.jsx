import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import Button, { getButtonClasses } from "../../components/ui/Button";
import PropertyBasicDetailsSection from "../../components/addProperty/PropertyBasicDetailsSection";
import PropertyAddressLocationSection from "../../components/addProperty/PropertyAddressLocationSection";
import PropertyRoomUploadSection from "../../components/addProperty/PropertyRoomUploadSection";
import OwnerTermsSection from "../../components/addProperty/OwnerTermsSection";
import {
  getFriendlyErrorMessage,
  validateUploadFiles,
} from "../../utils/security";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const DOC_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export default function AddPropertyPage() {
  const navigate = useNavigate();
  const [kycStatus, setKycStatus] = useState(null);
  const [checkingKyc, setCheckingKyc] = useState(true);
  const [terms, setTerms] = useState(null);
  const [termsAccepted, setTermsAccepted] = useState(false); // Never pre-ticked
  const [propertyPhotos, setPropertyPhotos] = useState([]);
  const [ownershipDocs, setOwnershipDocs] = useState([]);
  const [geoStatus, setGeoStatus] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    category: "PG",
    occupancyCategory: "Boys",
    description: "",
    line1: "",
    locality: "",
    city: "",
    state: "",
    pinCode: "",
    latitude: "",
    longitude: "",
    amenities: "Wi-Fi, Power Backup, CCTV",
    roomType: "Double Sharing",
    totalBeds: 10,
    availableBeds: 5,
    monthlyRent: 6500,
    securityDeposit: 6500,
    documentType: "Ownership Deed",
  });

  useEffect(() => {
    Promise.all([
      api
        .get("/owner/kyc")
        .then((res) =>
          setKycStatus(res.data?.data?.kyc?.status || "Not Submitted")
        )
        .catch(() => setKycStatus("Not Submitted")),
      api
        .get("/owner/terms")
        .then((res) => setTerms(res.data?.data))
        .catch(() => {}),
    ]).finally(() => setCheckingKyc(false));
  }, []);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Geolocation is not supported by your browser.");
      return;
    }
    setGeoStatus("Fetching current location...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }));
        setGeoStatus(
          `Coordinates fetched (${lat}, ${lng}). Resolving address...`
        );

        try {
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          if (geoRes.ok) {
            const geoData = await geoRes.json();
            const addr = geoData?.address || {};
            const line1Guess = [addr.house_number, addr.road, addr.building]
              .filter(Boolean)
              .join(" ");
            const localityGuess =
              addr.suburb ||
              addr.neighbourhood ||
              addr.village ||
              addr.town ||
              "";
            const cityGuess =
              addr.city || addr.state_district || addr.county || "";
            const stateGuess = addr.state || "";
            const pinGuess = (addr.postcode || "")
              .replace(/\D/g, "")
              .slice(0, 6);

            setForm((prev) => ({
              ...prev,
              line1: prev.line1 || line1Guess,
              locality: prev.locality || localityGuess,
              city: prev.city || cityGuess,
              state: prev.state || stateGuess,
              pinCode: prev.pinCode || pinGuess,
              latitude: lat,
              longitude: lng,
            }));
            setGeoStatus(
              `Location fetched: ${
                [localityGuess, cityGuess, stateGuess]
                  .filter(Boolean)
                  .join(", ") || `${lat}, ${lng}`
              }`
            );
          } else {
            setGeoStatus(`Coordinates fetched (${lat}, ${lng}).`);
          }
        } catch {
          setGeoStatus(
            `Coordinates fetched (${lat}, ${lng}). Please fill address fields.`
          );
        }
      },
      () => {
        setGeoStatus(
          "Location permission denied or unavailable. Enter coordinates manually."
        );
      },
      { timeout: 8000 }
    );
  };

  const handlePropertyPhotosSelect = (files) => {
    setError("");
    const check = validateUploadFiles(files, {
      allowedTypes: IMAGE_TYPES,
      maxCount: 10,
      label: "Property photo",
    });
    if (!check.ok) {
      setPropertyPhotos([]);
      setError(check.error);
      return;
    }
    setPropertyPhotos(check.files);
  };

  const handleOwnershipDocsSelect = (files) => {
    setError("");
    const check = validateUploadFiles(files, {
      allowedTypes: DOC_TYPES,
      maxCount: 5,
      label: "Ownership document",
    });
    if (!check.ok) {
      setOwnershipDocs([]);
      setError(check.error);
      return;
    }
    setOwnershipDocs(check.files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const name = form.name.trim();
    const description = form.description.trim();
    const line1 = form.line1.trim();
    const locality = form.locality.trim();
    const city = form.city.trim();
    const state = form.state.trim();
    const pinCode = form.pinCode.trim();
    const roomType = form.roomType.trim();

    if (name.length < 3) {
      setError("Property name must be at least 3 characters.");
      return;
    }
    if (description.length < 10) {
      setError("Description must be at least 10 characters.");
      return;
    }
    if (line1.length < 3 || locality.length < 2 || city.length < 2 || state.length < 2) {
      setError("Please fill in address line 1, locality, city, and state.");
      return;
    }
    if (!/^\d{6}$/.test(pinCode)) {
      setError("PIN code must be a valid 6-digit Indian postal code.");
      return;
    }

    const latNum = Number(form.latitude);
    const lngNum = Number(form.longitude);
    if (
      form.latitude === "" ||
      form.longitude === "" ||
      Number.isNaN(latNum) ||
      Number.isNaN(lngNum) ||
      latNum < -90 ||
      latNum > 90 ||
      lngNum < -180 ||
      lngNum > 180
    ) {
      setError(
        "Please provide valid Latitude (-90 to 90) and Longitude (-180 to 180)."
      );
      return;
    }

    const monthlyRent = Number(form.monthlyRent);
    const securityDeposit = Number(form.securityDeposit);
    if (roomType.length < 2) {
      setError("Room type must be at least 2 characters.");
      return;
    }
    if (Number.isNaN(monthlyRent) || monthlyRent < 500) {
      setError("Monthly rent must be at least ₹500.");
      return;
    }
    if (Number.isNaN(securityDeposit) || securityDeposit < 0) {
      setError("Security deposit cannot be negative.");
      return;
    }

    if (!termsAccepted) {
      setError("You must read and actively accept the Owner Terms & Conditions.");
      return;
    }
    if (ownershipDocs.length === 0) {
      setError("Please upload at least one ownership or authorization document.");
      return;
    }

    const photoCheck = validateUploadFiles(propertyPhotos, {
      allowedTypes: IMAGE_TYPES,
      maxCount: 10,
      label: "Property photo",
    });
    if (!photoCheck.ok) {
      setError(photoCheck.error);
      return;
    }

    const docCheck = validateUploadFiles(ownershipDocs, {
      allowedTypes: DOC_TYPES,
      maxCount: 5,
      label: "Ownership document",
    });
    if (!docCheck.ok) {
      setError(docCheck.error);
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries({
        ...form,
        name,
        description,
        line1,
        locality,
        city,
        state,
        pinCode,
        roomType,
        amenities: form.amenities.trim(),
      }).forEach(([k, v]) => fd.append(k, v));
      fd.append("termsAccepted", "true");

      for (const photo of propertyPhotos) {
        fd.append("propertyPhotos", photo);
      }
      for (const doc of ownershipDocs) {
        fd.append("ownershipDocs", doc);
      }

      await api.post("/owner/properties", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate("/owner/dashboard");
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Failed to submit property."));
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingKyc) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#E8D2B5] bg-white p-6 text-sm text-[#6B5B58]">
        Checking Owner KYC approval status...
      </div>
    );
  }

  if (kycStatus !== "Verified") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xs sm:p-8 space-y-4">
        <h1 className="text-2xl font-bold text-[#590907]">
          KYC Approval Required
        </h1>
        <p className="text-sm text-[#6B5B58]">
          Your current Owner KYC status is{" "}
          <span className="font-semibold text-[#590907]">{kycStatus}</span>.
          You can add a property only after Admin approves your KYC.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/owner/kyc"
            className={getButtonClasses({ variant: "primary", size: "sm" })}
          >
            {kycStatus === "Not Submitted"
              ? "Submit Owner KYC"
              : "View / Update KYC"}
          </Link>
          <Link
            to="/owner/dashboard"
            className={getButtonClasses({
              variant: "secondary",
              size: "sm",
              className: "border-[#E8D2B5] text-[#590907]",
            })}
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xs sm:p-8">
      <h1 className="text-2xl font-bold text-[#590907]">
        List a PG or Hostel
      </h1>
      <p className="mt-1 text-sm text-[#6B5B58]">
        Submit property details, initial room inventory, ownership proof, and
        accept the RoomSplits Owner Terms &amp; Conditions.
      </p>

      {error && (
        <div
          id="add-property-error"
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <PropertyBasicDetailsSection form={form} onChange={setForm} />

        <PropertyAddressLocationSection
          form={form}
          onChange={setForm}
          geoStatus={geoStatus}
          onUseCurrentLocation={handleUseCurrentLocation}
        />

        <PropertyRoomUploadSection
          form={form}
          onChange={setForm}
          onPropertyPhotosChange={handlePropertyPhotosSelect}
          onOwnershipDocsChange={handleOwnershipDocsSelect}
        />

        <OwnerTermsSection
          terms={terms}
          termsAccepted={termsAccepted}
          onTermsAcceptedChange={setTermsAccepted}
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={submitting}
          className="w-full"
        >
          {submitting
            ? "Submitting Property..."
            : "Submit Property for Admin Review"}
        </Button>
      </form>
    </div>
  );
}

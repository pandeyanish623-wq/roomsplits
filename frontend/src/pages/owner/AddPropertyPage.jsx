import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import Button, { getButtonClasses } from "../../components/ui/Button";
import PropertyBasicDetailsSection from "../../components/addProperty/PropertyBasicDetailsSection";
import PropertyAddressLocationSection from "../../components/addProperty/PropertyAddressLocationSection";
import PropertyRoomUploadSection from "../../components/addProperty/PropertyRoomUploadSection";
import OwnerTermsSection from "../../components/addProperty/OwnerTermsSection";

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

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

    if (!termsAccepted) {
      setError("You must read and actively accept the Owner Terms & Conditions.");
      return;
    }
    if (ownershipDocs.length === 0) {
      setError("Please upload at least one ownership or authorization document.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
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
      const data = err.response?.data;
      setError(
        data?.errors?.join(" ") ||
          data?.message ||
          "Failed to submit property."
      );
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
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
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
          onPropertyPhotosChange={setPropertyPhotos}
          onOwnershipDocsChange={setOwnershipDocs}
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

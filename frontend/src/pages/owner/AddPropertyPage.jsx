import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Compass } from "lucide-react";
import api from "../../services/api";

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
      api.get("/owner/kyc").then((res) => setKycStatus(res.data?.data?.kyc?.status || "Not Submitted")).catch(() => setKycStatus("Not Submitted")),
      api.get("/owner/terms").then((res) => setTerms(res.data?.data)).catch(() => {}),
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
        setGeoStatus(`Coordinates fetched (${lat}, ${lng}). Resolving address...`);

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
              addr.suburb || addr.neighbourhood || addr.village || addr.town || "";
            const cityGuess = addr.city || addr.state_district || addr.county || "";
            const stateGuess = addr.state || "";
            const pinGuess = (addr.postcode || "").replace(/\D/g, "").slice(0, 6);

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
              `Location fetched: ${[localityGuess, cityGuess, stateGuess].filter(Boolean).join(", ") || `${lat}, ${lng}`}`
            );
          } else {
            setGeoStatus(`Coordinates fetched (${lat}, ${lng}).`);
          }
        } catch {
          setGeoStatus(`Coordinates fetched (${lat}, ${lng}). Please fill address fields.`);
        }
      },
      () => {
        setGeoStatus("Location permission denied or unavailable. Enter coordinates manually.");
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
      setError("Please provide valid Latitude (-90 to 90) and Longitude (-180 to 180).");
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
            className="rounded-xl bg-[#590907] px-4 py-2 text-xs font-semibold text-white hover:bg-[#420605]"
          >
            {kycStatus === "Not Submitted" ? "Submit Owner KYC" : "View / Update KYC"}
          </Link>
          <Link
            to="/owner/dashboard"
            className="rounded-xl border border-[#E8D2B5] px-4 py-2 text-xs font-semibold text-[#590907]"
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
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Property Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            >
              <option value="PG">PG</option>
              <option value="Hostel">Hostel</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Occupancy</label>
            <select
              value={form.occupancyCategory}
              onChange={(e) =>
                setForm({ ...form, occupancyCategory: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            >
              <option value="Boys">Boys</option>
              <option value="Girls">Girls</option>
              <option value="Co-ed">Co-ed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold">
              Amenities (comma separated)
            </label>
            <input
              type="text"
              value={form.amenities}
              onChange={(e) => setForm({ ...form, amenities: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">Description</label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Address Line 1</label>
            <input
              type="text"
              required
              value={form.line1}
              onChange={(e) => setForm({ ...form, line1: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Locality</label>
            <input
              type="text"
              required
              value={form.locality}
              onChange={(e) => setForm({ ...form, locality: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold">City</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">State</label>
            <input
              type="text"
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">PIN Code</label>
            <input
              type="text"
              required
              maxLength={6}
              value={form.pinCode}
              onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2]/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#590907]">
                Exact Property Location (Coordinates)
              </p>
              <p className="text-[11px] text-[#6B5B58]">
                Fetch your current location to auto-fill address &amp; coordinates, or enter Latitude and Longitude manually.
              </p>
            </div>
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#590907] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#420605]"
            >
              <Compass className="h-3.5 w-3.5" />
              Use Current Location
            </button>
          </div>
          {geoStatus && (
            <p className="text-xs font-medium text-[#590907]">{geoStatus}</p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Latitude</label>
              <input
                type="number"
                step="any"
                required
                placeholder="e.g. 23.344100"
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Longitude</label>
              <input
                type="number"
                step="any"
                required
                placeholder="e.g. 85.309600"
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Room Type</label>
            <input
              type="text"
              required
              value={form.roomType}
              onChange={(e) => setForm({ ...form, roomType: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Monthly Rent (₹)</label>
            <input
              type="number"
              required
              min={500}
              value={form.monthlyRent}
              onChange={(e) =>
                setForm({ ...form, monthlyRent: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">
              Security Deposit (₹)
            </label>
            <input
              type="number"
              required
              min={0}
              value={form.securityDeposit}
              onChange={(e) =>
                setForm({ ...form, securityDeposit: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">
              Property Photos (optional)
            </label>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) =>
                setPropertyPhotos(Array.from(e.target.files || []))
              }
              className="mt-1 block w-full text-xs text-[#6B5B58]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">
              Ownership / Authorization Proof (PDF or Image)
            </label>
            <input
              type="file"
              multiple
              required
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) =>
                setOwnershipDocs(Array.from(e.target.files || []))
              }
              className="mt-1 block w-full text-xs text-[#6B5B58]"
            />
          </div>
        </div>

        {/* Full 15-section Appendix A Terms & Conditions */}
        <div className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#590907]">
              RoomSplits Owner Terms &amp; Conditions
            </h2>
            <span className="text-[11px] text-[#6B5B58]">
              Last Updated: {terms?.lastUpdated || "10 December 2026"}
            </span>
          </div>

          <div className="mt-3 max-h-60 space-y-3 overflow-y-auto rounded-lg border border-[#E8D2B5]/70 bg-white p-3 text-xs text-[#2B1D1B]">
            {terms?.sections?.map((sec) => (
              <div key={sec.number}>
                <p className="font-bold text-[#590907]">
                  {sec.number}. {sec.title}
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#5C4D4B]">
                  {sec.points.map((pt, idx) => (
                    <li key={idx}>{pt}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <label className="mt-3 flex items-start gap-2.5 text-xs font-medium text-[#2B1D1B]">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#590907]"
            />
            <span>
              I have read, understood, and voluntarily agree to the RoomSplits
              Owner Terms &amp; Conditions.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#590907] py-2.5 text-sm font-semibold text-white transition hover:bg-[#420605] disabled:opacity-60"
        >
          {submitting
            ? "Submitting Property..."
            : "Submit Property for Admin Review"}
        </button>
      </form>
    </div>
  );
}

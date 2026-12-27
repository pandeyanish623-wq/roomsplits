import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BedDouble,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Utensils,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { ErrorState, LoadingState } from "../components/common/StateFeedback";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1000&q=80";

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [visitForm, setVisitForm] = useState({
    preferredDate: "",
    preferredTimeWindow: "10:00 AM - 12:00 PM",
    tenantNotes: "",
  });
  const [visitOrder, setVisitOrder] = useState(null);
  const [visitError, setVisitError] = useState("");
  const [submittingVisit, setSubmittingVisit] = useState(false);

  const [selectedRoomForBooking, setSelectedRoomForBooking] = useState(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [moveInDate, setMoveInDate] = useState("");
  const [stayDurationMonths, setStayDurationMonths] = useState(6);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get(`/properties/${id}`)
      .then((res) => {
        setProperty(res.data?.data?.property || null);
        setRooms(res.data?.data?.rooms || []);
      })
      .catch((err) => {
        setError(
          err.response?.data?.message || "Property not found or unavailable."
        );
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleRequestVisit = async (e) => {
    e.preventDefault();
    setVisitError("");
    setSubmittingVisit(true);
    try {
      const res = await api.post("/visits", {
        propertyId: id,
        preferredDate: visitForm.preferredDate,
        preferredTimeWindow: visitForm.preferredTimeWindow,
        tenantNotes: visitForm.tenantNotes,
      });
      setVisitOrder(res.data?.data);
    } catch (err) {
      setVisitError(
        err.response?.data?.errors?.join(" ") ||
          err.response?.data?.message ||
          "Could not initiate visit request."
      );
    } finally {
      setSubmittingVisit(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!visitOrder?.orderId) return;
    setVisitError("");
    setSubmittingVisit(true);
    try {
      await api.post("/visits/verify-payment", { orderId: visitOrder.orderId });
      navigate("/tenant/dashboard");
    } catch (err) {
      setVisitError(
        err.response?.data?.message || "Payment verification failed."
      );
    } finally {
      setSubmittingVisit(false);
    }
  };

  const handleApplyToBook = async (e) => {
    e.preventDefault();
    if (!selectedRoomForBooking) return;
    setBookingError("");
    setBookingMessage("");
    try {
      await api.post("/bookings", {
        propertyId: id,
        roomId: selectedRoomForBooking._id,
        moveInDate,
        stayDurationMonths: Number(stayDurationMonths),
      });
      setBookingMessage(
        "Booking request submitted! Track Owner invitation in your Tenant Dashboard."
      );
      setSelectedRoomForBooking(null);
    } catch (err) {
      setBookingError(
        err.response?.data?.errors?.join(" ") ||
          err.response?.data?.message ||
          "Could not submit booking request."
      );
    }
  };

  if (loading) return <LoadingState message="Loading property details..." />;
  if (error || !property) {
    return (
      <ErrorState
        title="Property Unavailable"
        message={error || "This listing could not be loaded."}
      />
    );
  }

  const coords = property.location?.coordinates;
  const mapUrl =
    Array.isArray(coords) && coords.length === 2
      ? `https://www.google.com/maps?q=${coords[1]},${coords[0]}`
      : null;

  return (
    <div className="space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#590907] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Browse Properties
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-[#E8D2B5] bg-white">
            <img
              src={
                property.photos?.[activePhotoIndex]?.url ||
                property.photos?.[0]?.url ||
                FALLBACK_IMAGE
              }
              alt={property.name}
              className="h-72 w-full object-cover sm:h-96"
            />
            {property.photos?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto border-t border-[#E8D2B5]/60 bg-[#FAF7F2] p-3">
                {property.photos.map((photo, idx) => (
                  <button
                    key={photo.url || idx}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      idx === activePhotoIndex
                        ? "border-[#590907]"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={photo.url}
                      alt={`${property.name} ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E8D2B5] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#E8D2B5]/70 px-2.5 py-0.5 text-xs font-semibold text-[#590907]">
                    {property.category}
                  </span>
                  <span className="rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-xs font-semibold text-[#2B1D1B]">
                    {property.occupancyCategory}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6EC] px-2.5 py-0.5 text-xs font-semibold text-[#1E6F43]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified Listing
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-bold text-[#590907] sm:text-3xl">
                  {property.name}
                </h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-[#6B5B58]">
                  <MapPin className="h-4 w-4 text-[#590907]" />
                  {property.address?.locality}, {property.address?.city},{" "}
                  {property.address?.state} - {property.address?.pinCode}
                </p>
              </div>

              {mapUrl && (
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-[#E8D2B5] px-3.5 py-2 text-xs font-semibold text-[#590907] hover:bg-[#FAF7F2]"
                >
                  View Approximate Map
                </a>
              )}
            </div>

            <p className="text-sm leading-relaxed text-[#2B1D1B]">
              {property.description}
            </p>

            {property.amenities?.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-[#590907]">Amenities</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {property.amenities.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#2B1D1B]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-4 border-t border-[#E8D2B5]/60 pt-4 sm:grid-cols-2">
              <div className="space-y-1">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#590907]">
                  <Utensils className="h-4 w-4" />
                  Food &amp; Meals
                </h3>
                <p className="text-xs text-[#6B5B58]">
                  {property.food?.available
                    ? `${property.food.planType || "Meals available"} ${
                        property.food.monthlyCharge
                          ? `(₹${property.food.monthlyCharge}/month)`
                          : "(Included)"
                      }`
                    : "No meal plan listed"}
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#590907]">
                  <ShieldCheck className="h-4 w-4" />
                  House Rules
                </h3>
                <p className="text-xs text-[#6B5B58]">
                  {property.rules?.gateTiming
                    ? `Gate timing: ${property.rules.gateTiming}. `
                    : ""}
                  {property.rules?.visitorPolicy ||
                    "Standard PG/Hostel visitor policy applies."}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8D2B5] bg-white p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
              <BedDouble className="h-5 w-5" />
              Room Options &amp; Pricing
            </h2>

            {rooms.length === 0 ? (
              <p className="text-sm text-[#6B5B58]">
                Room inventory details will be updated by the owner.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {rooms.map((room) => (
                  <div
                    key={room._id}
                    className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-[#2B1D1B]">
                        {room.roomType}
                      </h3>
                      <span className="text-xs font-semibold text-[#1E6F43]">
                        {room.availableBeds} / {room.totalBeds} beds open
                      </span>
                    </div>
                    <p className="text-lg font-extrabold text-[#590907]">
                      ₹{Number(room.monthlyRent).toLocaleString("en-IN")}
                      <span className="text-xs font-normal text-[#6B5B58]">
                        {" "}
                        / month
                      </span>
                    </p>
                    <p className="text-xs text-[#6B5B58]">
                      Security Deposit: ₹
                      {Number(room.securityDeposit || 0).toLocaleString("en-IN")}
                    </p>
                    {user?.role === "tenant" && room.availableBeds > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRoomForBooking(room);
                          setBookingMessage("");
                          setBookingError("");
                        }}
                        className="mt-2 w-full rounded-lg border border-[#590907] py-1.5 text-xs font-semibold text-[#590907] transition hover:bg-[#590907] hover:text-white"
                      >
                        Apply to Book
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {bookingMessage && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                {bookingMessage}
              </div>
            )}
            {bookingError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {bookingError}
              </div>
            )}

            {selectedRoomForBooking && (
              <form
                onSubmit={handleApplyToBook}
                className="rounded-xl border border-[#590907]/30 bg-[#E8D2B5]/30 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#590907]">
                    Apply for {selectedRoomForBooking.roomType}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedRoomForBooking(null)}
                    className="text-xs text-[#6B5B58] hover:underline"
                  >
                    Cancel
                  </button>
                </div>
                <p className="text-xs text-[#5C4D4B]">
                  Initial booking payment on Owner invitation: 1st month rent (₹
                  {selectedRoomForBooking.monthlyRent}) + security deposit (₹
                  {selectedRoomForBooking.securityDeposit}).
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold">
                      Move-in Date
                    </label>
                    <input
                      type="date"
                      required
                      value={moveInDate}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">
                      Stay Duration (months)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={36}
                      required
                      value={stayDurationMonths}
                      onChange={(e) => setStayDurationMonths(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#590907] px-4 py-2 text-xs font-semibold text-white hover:bg-[#420605]"
                >
                  Submit Booking Request
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Visit Request Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-20 rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xs space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
              <Calendar className="h-5 w-5" />
              Request a Visit (₹9)
            </h2>
            <p className="text-xs leading-relaxed text-[#6B5B58]">
              ₹9 is a RoomSplits platform fee so visit requests remain genuine.
              Payment alone does not confirm a visit—Owner approval is required.
            </p>

            {visitError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {visitError}
              </div>
            )}

            {!user ? (
              <Link
                to="/login"
                className="block w-full rounded-xl bg-[#590907] py-3 text-center text-sm font-semibold text-white transition hover:bg-[#420605]"
              >
                Login as Tenant to Request Visit
              </Link>
            ) : user.role !== "tenant" ? (
              <p className="rounded-xl bg-[#E8D2B5]/50 p-3 text-center text-xs font-medium text-[#590907]">
                Switch to a Tenant account to request a visit.
              </p>
            ) : visitOrder ? (
              <div className="space-y-3 rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-4">
                <p className="text-xs font-bold text-[#590907]">
                  Order Created: <code>{visitOrder.orderId}</code>
                </p>
                <p className="text-xs text-[#5C4D4B]">
                  Mode: <strong>{visitOrder.mode}</strong> &bull; Amount:{" "}
                  <strong>₹{visitOrder.amount}</strong>
                </p>
                <button
                  type="button"
                  disabled={submittingVisit}
                  onClick={handleVerifyPayment}
                  className="w-full rounded-xl bg-emerald-700 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {submittingVisit
                    ? "Verifying Payment..."
                    : "Complete & Verify ₹9 Payment"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestVisit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2B1D1B]">
                    Preferred Visit Date
                  </label>
                  <input
                    type="date"
                    required
                    value={visitForm.preferredDate}
                    onChange={(e) =>
                      setVisitForm({
                        ...visitForm,
                        preferredDate: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B1D1B]">
                    Preferred Time Window
                  </label>
                  <select
                    value={visitForm.preferredTimeWindow}
                    onChange={(e) =>
                      setVisitForm({
                        ...visitForm,
                        preferredTimeWindow: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs"
                  >
                    <option value="10:00 AM - 12:00 PM">
                      10:00 AM - 12:00 PM
                    </option>
                    <option value="12:00 PM - 02:00 PM">
                      12:00 PM - 02:00 PM
                    </option>
                    <option value="03:00 PM - 05:00 PM">
                      03:00 PM - 05:00 PM
                    </option>
                    <option value="05:00 PM - 07:00 PM">
                      05:00 PM - 07:00 PM
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B1D1B]">
                    Notes for Owner (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={visitForm.tenantNotes}
                    onChange={(e) =>
                      setVisitForm({
                        ...visitForm,
                        tenantNotes: e.target.value,
                      })
                    }
                    placeholder="Interested in double-sharing room..."
                    className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingVisit}
                  className="w-full rounded-xl bg-[#590907] py-3 text-sm font-semibold text-white transition hover:bg-[#420605] disabled:opacity-60"
                >
                  {submittingVisit
                    ? "Creating Order..."
                    : "Pay ₹9 & Request Visit"}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

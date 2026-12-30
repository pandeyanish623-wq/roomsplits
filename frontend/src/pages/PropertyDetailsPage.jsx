import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Compass, SearchX } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { LoadingState } from "../components/common/StateFeedback";
import { getButtonClasses } from "../components/ui/Button";
import PropertyGallery from "../components/properties/PropertyGallery";
import PropertyOverview from "../components/properties/PropertyOverview";
import PropertyRoomOptions from "../components/properties/PropertyRoomOptions";
import VisitRequestCard from "../components/properties/VisitRequestCard";
import {
  getFriendlyErrorMessage,
  getSafeExternalUrl,
  isValidObjectId,
} from "../utils/security";

function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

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
    if (!isValidObjectId(id)) {
      setProperty(null);
      setRooms([]);
      setError("This property could not be found or the link is invalid.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    api
      .get(`/properties/${encodeURIComponent(id)}`)
      .then((res) => {
        setProperty(res.data?.data?.property || null);
        setRooms(res.data?.data?.rooms || []);
      })
      .catch((err) => {
        setError(
          getFriendlyErrorMessage(
            err,
            "This property could not be found or the link is invalid."
          )
        );
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleRequestVisit = async (e) => {
    e.preventDefault();
    setVisitError("");

    if (!visitForm.preferredDate) {
      setVisitError("Please select your preferred visit date.");
      return;
    }
    if (visitForm.preferredDate < getTodayIsoDate()) {
      setVisitError("Preferred visit date cannot be in the past.");
      return;
    }
    const notes = visitForm.tenantNotes.trim();
    if (notes.length > 500) {
      setVisitError("Notes for the owner cannot exceed 500 characters.");
      return;
    }

    setSubmittingVisit(true);
    try {
      const res = await api.post("/visits", {
        propertyId: id,
        preferredDate: visitForm.preferredDate,
        preferredTimeWindow: visitForm.preferredTimeWindow,
        tenantNotes: notes,
      });
      setVisitOrder(res.data?.data);
    } catch (err) {
      setVisitError(
        getFriendlyErrorMessage(err, "Could not initiate visit request.")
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
        getFriendlyErrorMessage(err, "Payment verification failed.")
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

    if (!moveInDate) {
      setBookingError("Please select your preferred move-in date.");
      return;
    }
    if (moveInDate < getTodayIsoDate()) {
      setBookingError("Move-in date cannot be in the past.");
      return;
    }
    const months = Number(stayDurationMonths);
    if (!Number.isInteger(months) || months < 1 || months > 36) {
      setBookingError("Stay duration must be between 1 and 36 months.");
      return;
    }

    try {
      await api.post("/bookings", {
        propertyId: id,
        roomId: selectedRoomForBooking._id,
        moveInDate,
        stayDurationMonths: months,
      });
      setBookingMessage(
        "Booking request submitted! Track Owner invitation in your Tenant Dashboard."
      );
      setSelectedRoomForBooking(null);
    } catch (err) {
      setBookingError(
        getFriendlyErrorMessage(err, "Could not submit booking request.")
      );
    }
  };

  if (loading) return <LoadingState message="Loading property details..." />;
  if (error || !property) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12">
        <div className="rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-7 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--rs-cream-beige)]/60 text-[var(--rs-burgundy)]">
            <SearchX className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[var(--rs-burgundy)]">
            Property Unavailable
          </h1>
          <p className="text-sm text-[var(--rs-muted)]">
            {error || "This property could not be found or the link is invalid."}
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className={getButtonClasses({ variant: "primary", size: "md" })}
            >
              <Compass className="h-4 w-4" />
              Back to Browse Properties
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const coords = property.location?.coordinates;
  const mapUrl =
    Array.isArray(coords) &&
    coords.length === 2 &&
    Number.isFinite(Number(coords[0])) &&
    Number.isFinite(Number(coords[1]))
      ? getSafeExternalUrl(
          `https://www.google.com/maps?q=${encodeURIComponent(
            coords[1]
          )},${encodeURIComponent(coords[0])}`
        )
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
          <PropertyGallery
            photos={property.photos}
            propertyName={property.name}
            activePhotoIndex={activePhotoIndex}
            onSelectPhoto={setActivePhotoIndex}
          />

          <PropertyOverview property={property} mapUrl={mapUrl} />

          <PropertyRoomOptions
            rooms={rooms}
            userRole={user?.role}
            selectedRoomForBooking={selectedRoomForBooking}
            onSelectRoom={(room) => {
              setSelectedRoomForBooking(room);
              setBookingMessage("");
              setBookingError("");
            }}
            onCancelBooking={() => setSelectedRoomForBooking(null)}
            moveInDate={moveInDate}
            onMoveInDateChange={setMoveInDate}
            stayDurationMonths={stayDurationMonths}
            onStayDurationChange={setStayDurationMonths}
            bookingMessage={bookingMessage}
            bookingError={bookingError}
            onApplyToBook={handleApplyToBook}
          />
        </div>

        <VisitRequestCard
          user={user}
          visitForm={visitForm}
          onVisitFormChange={setVisitForm}
          visitOrder={visitOrder}
          visitError={visitError}
          submittingVisit={submittingVisit}
          onRequestVisit={handleRequestVisit}
          onVerifyPayment={handleVerifyPayment}
        />
      </div>
    </div>
  );
}

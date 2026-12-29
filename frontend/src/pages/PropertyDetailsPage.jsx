import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { ErrorState, LoadingState } from "../components/common/StateFeedback";
import PropertyGallery from "../components/properties/PropertyGallery";
import PropertyOverview from "../components/properties/PropertyOverview";
import PropertyRoomOptions from "../components/properties/PropertyRoomOptions";
import VisitRequestCard from "../components/properties/VisitRequestCard";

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

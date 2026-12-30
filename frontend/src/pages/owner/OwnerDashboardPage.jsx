import { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { getFriendlyErrorMessage } from "../../utils/security";
import NotificationCenter from "../../components/common/NotificationCenter";
import {
  ErrorState,
  LoadingState,
} from "../../components/common/StateFeedback";
import OwnerKycBanner from "../../components/owner/OwnerKycBanner";
import OwnerBookingRequestsSection from "../../components/owner/OwnerBookingRequestsSection";
import OwnerVisitRequestsSection from "../../components/owner/OwnerVisitRequestsSection";
import OwnerPropertiesSection from "../../components/owner/OwnerPropertiesSection";
import OwnerPaymentsSection from "../../components/owner/OwnerPaymentsSection";
import OwnerDecisionModal from "../../components/owner/OwnerDecisionModal";

const INITIAL_ROOM_FORM = {
  roomType: "Double Sharing",
  label: "",
  totalBeds: 4,
  availableBeds: 2,
  monthlyRent: 6500,
  securityDeposit: 6500,
  hasAttachedBathroom: false,
  isAc: false,
  isFurnished: true,
};

export default function OwnerDashboardPage() {
  const { user } = useAuth();
  const [kyc, setKyc] = useState(null);
  const [properties, setProperties] = useState([]);
  const [visits, setVisits] = useState([]);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  // Inline decision modal state (replaces browser prompt)
  const [decisionModal, setDecisionModal] = useState(null); // { type: 'visit'|'booking', id, decision, label }
  const [decisionNotes, setDecisionNotes] = useState("");
  const [submittingDecision, setSubmittingDecision] = useState(false);

  // Room & Bed management drawer/panel per property
  const [activePropertyForRooms, setActivePropertyForRooms] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [roomForm, setRoomForm] = useState(INITIAL_ROOM_FORM);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [editRoomValues, setEditRoomValues] = useState({
    totalBeds: 1,
    availableBeds: 0,
    monthlyRent: 500,
    securityDeposit: 0,
    isActive: true,
  });

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [kycRes, propRes, visitRes, bookRes, payRes] = await Promise.all([
        api.get("/owner/kyc"),
        api.get("/owner/properties"),
        api.get("/visits/owner"),
        api.get("/bookings/owner"),
        api.get("/payments/owner"),
      ]);
      setKyc(kycRes.data?.data?.kyc || null);
      setProperties(propRes.data?.data?.properties || []);
      setVisits(visitRes.data?.data?.visits || []);
      setBookingRequests(bookRes.data?.data?.requests || []);
      setPayments(payRes.data?.data?.payments || []);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Failed to load owner workspace."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const openDecisionModal = (type, id, decision, label) => {
    setDecisionModal({ type, id, decision, label });
    setDecisionNotes("");
  };

  const submitDecision = async (e) => {
    e.preventDefault();
    if (!decisionModal) return;
    setSubmittingDecision(true);
    setError("");
    try {
      if (decisionModal.type === "visit") {
        await api.patch(`/visits/${decisionModal.id}/respond`, {
          decision: decisionModal.decision,
          ownerNotes: decisionNotes,
        });
        setActionMessage(`Visit request marked ${decisionModal.decision}.`);
      } else {
        await api.patch(`/bookings/${decisionModal.id}/respond`, {
          decision: decisionModal.decision,
          ownerRemarks: decisionNotes,
        });
        setActionMessage(
          decisionModal.decision === "Invite"
            ? "Booking invitation sent to tenant."
            : "Booking request rejected."
        );
      }
      setDecisionModal(null);
      loadWorkspace();
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Could not submit your decision."));
    } finally {
      setSubmittingDecision(false);
    }
  };

  const loadPropertyRooms = async (property) => {
    setActivePropertyForRooms(property);
    setRoomsLoading(true);
    setEditingRoomId(null);
    setError("");
    try {
      const res = await api.get(`/rooms/property/${property._id}`);
      setRooms(res.data?.data?.rooms || []);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Failed to load rooms."));
    } finally {
      setRoomsLoading(false);
    }
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (!activePropertyForRooms) return;
    setError("");

    const totalBeds = Number(roomForm.totalBeds);
    const availableBeds = Number(roomForm.availableBeds);
    const monthlyRent = Number(roomForm.monthlyRent);
    const securityDeposit = Number(roomForm.securityDeposit);

    if (!Number.isInteger(totalBeds) || totalBeds < 1) {
      setError("Total beds must be at least 1.");
      return;
    }
    if (!Number.isInteger(availableBeds) || availableBeds < 0 || availableBeds > totalBeds) {
      setError("Available beds must be between 0 and total beds.");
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

    try {
      await api.post("/rooms", {
        propertyId: activePropertyForRooms._id,
        ...roomForm,
        roomType: roomForm.roomType.trim(),
        label: roomForm.label.trim(),
        totalBeds,
        availableBeds,
        monthlyRent,
        securityDeposit,
      });
      setRoomForm(INITIAL_ROOM_FORM);
      setActionMessage("Room added to property inventory.");
      await loadPropertyRooms(activePropertyForRooms);
      loadWorkspace();
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Could not add room."));
    }
  };

  const startEditRoom = (room) => {
    setEditingRoomId(room._id);
    setEditRoomValues({
      totalBeds: room.totalBeds,
      availableBeds: room.availableBeds,
      monthlyRent: room.monthlyRent,
      securityDeposit: room.securityDeposit || 0,
      isActive: room.isActive !== false,
    });
  };

  const handleSaveRoomEdit = async (roomId) => {
    setError("");

    const totalBeds = Number(editRoomValues.totalBeds);
    const availableBeds = Number(editRoomValues.availableBeds);
    const monthlyRent = Number(editRoomValues.monthlyRent);
    const securityDeposit = Number(editRoomValues.securityDeposit);

    if (!Number.isInteger(totalBeds) || totalBeds < 1) {
      setError("Total beds must be at least 1.");
      return;
    }
    if (!Number.isInteger(availableBeds) || availableBeds < 0 || availableBeds > totalBeds) {
      setError("Available beds must be between 0 and total beds.");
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

    try {
      await api.patch(`/rooms/${roomId}`, {
        totalBeds,
        availableBeds,
        monthlyRent,
        securityDeposit,
        isActive: Boolean(editRoomValues.isActive),
      });
      setEditingRoomId(null);
      setActionMessage("Room availability & pricing updated.");
      await loadPropertyRooms(activePropertyForRooms);
      loadWorkspace();
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Could not update room."));
    }
  };

  if (loading) {
    return <LoadingState message="Loading owner workspace..." />;
  }

  const canListProperty = kyc && kyc.status === "Verified";

  return (
    <div className="space-y-8">
      <OwnerKycBanner
        user={user}
        kyc={kyc}
        canListProperty={canListProperty}
      />

      {error && <ErrorState message={error} onRetry={loadWorkspace} />}
      {actionMessage && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <span>{actionMessage}</span>
          <button
            type="button"
            onClick={() => setActionMessage("")}
            className="text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <OwnerBookingRequestsSection
        bookingRequests={bookingRequests}
        onOpenDecision={openDecisionModal}
      />

      <OwnerVisitRequestsSection
        visits={visits}
        onOpenDecision={openDecisionModal}
      />

      <OwnerPropertiesSection
        properties={properties}
        canListProperty={canListProperty}
        activePropertyForRooms={activePropertyForRooms}
        onOpenRooms={loadPropertyRooms}
        onCloseRooms={() => setActivePropertyForRooms(null)}
        rooms={rooms}
        roomsLoading={roomsLoading}
        roomForm={roomForm}
        onRoomFormChange={setRoomForm}
        onAddRoom={handleAddRoom}
        editingRoomId={editingRoomId}
        editRoomValues={editRoomValues}
        onEditRoomValuesChange={setEditRoomValues}
        onStartEditRoom={startEditRoom}
        onCancelEditRoom={() => setEditingRoomId(null)}
        onSaveRoomEdit={handleSaveRoomEdit}
      />

      <OwnerPaymentsSection payments={payments} />

      <NotificationCenter />

      <OwnerDecisionModal
        decisionModal={decisionModal}
        decisionNotes={decisionNotes}
        onDecisionNotesChange={setDecisionNotes}
        submittingDecision={submittingDecision}
        onClose={() => setDecisionModal(null)}
        onSubmit={submitDecision}
      />
    </div>
  );
}

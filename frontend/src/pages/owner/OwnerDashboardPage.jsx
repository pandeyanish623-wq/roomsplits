import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BedDouble,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  Home,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import NotificationCenter from "../../components/common/NotificationCenter";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../../components/common/StateFeedback";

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
      setError(
        err.response?.data?.message || "Failed to load owner workspace."
      );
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
      setError(
        err.response?.data?.message || "Could not submit your decision."
      );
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
      setError(err.response?.data?.message || "Failed to load rooms.");
    } finally {
      setRoomsLoading(false);
    }
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (!activePropertyForRooms) return;
    setError("");
    try {
      await api.post("/rooms", {
        propertyId: activePropertyForRooms._id,
        ...roomForm,
        totalBeds: Number(roomForm.totalBeds),
        availableBeds: Number(roomForm.availableBeds),
        monthlyRent: Number(roomForm.monthlyRent),
        securityDeposit: Number(roomForm.securityDeposit),
      });
      setRoomForm(INITIAL_ROOM_FORM);
      setActionMessage("Room added to property inventory.");
      await loadPropertyRooms(activePropertyForRooms);
      loadWorkspace();
    } catch (err) {
      setError(
        err.response?.data?.errors?.join(" ") ||
          err.response?.data?.message ||
          "Could not add room."
      );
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
    try {
      await api.patch(`/rooms/${roomId}`, {
        totalBeds: Number(editRoomValues.totalBeds),
        availableBeds: Number(editRoomValues.availableBeds),
        monthlyRent: Number(editRoomValues.monthlyRent),
        securityDeposit: Number(editRoomValues.securityDeposit),
        isActive: Boolean(editRoomValues.isActive),
      });
      setEditingRoomId(null);
      setActionMessage("Room availability & pricing updated.");
      await loadPropertyRooms(activePropertyForRooms);
      loadWorkspace();
    } catch (err) {
      setError(
        err.response?.data?.errors?.join(" ") ||
          err.response?.data?.message ||
          "Could not update room."
      );
    }
  };

  if (loading) {
    return <LoadingState message="Loading owner workspace..." />;
  }

  const canListProperty = kyc && kyc.status === "Verified";

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#590907]">Owner Workspace</h1>
          <p className="mt-1 text-sm text-[#6B5B58]">
            Signed in as {user?.fullName} ({user?.email})
          </p>
        </div>

        {canListProperty ? (
          <Link
            to="/owner/properties/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#590907] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#420605]"
          >
            <Plus className="h-4 w-4" />
            Add Property
          </Link>
        ) : (
          <Link
            to="/owner/kyc"
            className="inline-flex items-center gap-2 rounded-xl bg-[#590907] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#420605]"
          >
            <ShieldCheck className="h-4 w-4" />
            Complete KYC First
          </Link>
        )}
      </div>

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

      {/* KYC Gate Card */}
      <div className="rounded-2xl border border-[#E8D2B5] bg-[#E8D2B5]/35 p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-[#590907]" />
            <div>
              <h2 className="text-sm font-bold text-[#2B1D1B]">
                Owner KYC Status:{" "}
                <span className="text-[#590907]">
                  {kyc ? kyc.status : "Not Submitted"}
                </span>
              </h2>
              <p className="text-xs text-[#5C4D4B]">
                {kyc
                  ? kyc.reviewRemarks || kyc.adminRemarks
                    ? `Admin remarks: ${kyc.reviewRemarks || kyc.adminRemarks}`
                    : kyc.status === "Verified"
                    ? "Your KYC is verified. You can now add and manage properties."
                    : "Your KYC is under Admin review. You can add properties once Admin approves your KYC."
                  : "You must complete your Owner KYC and get Admin approval before listing a property."}
              </p>
            </div>
          </div>
          <Link
            to="/owner/kyc"
            className="text-xs font-semibold text-[#590907] hover:underline"
          >
            {kyc ? "View / Update KYC" : "Submit KYC →"}
          </Link>
        </div>
      </div>

      {/* Booking Requests */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
          <Home className="h-5 w-5" />
          Booking Requests
        </h2>
        {bookingRequests.length === 0 ? (
          <EmptyState
            title="No booking requests yet"
            description="Tenant booking applications will appear here for you to send an invitation."
          />
        ) : (
          <div className="space-y-3">
            {bookingRequests.map((b) => (
              <div
                key={b._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E8D2B5] bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-[#2B1D1B]">
                      {b.tenantId?.fullName} &rarr; {b.propertyId?.name} (
                      {b.roomId?.roomType})
                    </h3>
                    <span className="rounded-full bg-[#E8D2B5]/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#590907]">
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5B58]">
                    Move-in:{" "}
                    {new Date(b.moveInDate).toLocaleDateString("en-IN")} &bull;
                    Rent: ₹{b.monthlyRentSnapshot} + Deposit: ₹
                    {b.securityDepositSnapshot}
                  </p>
                </div>

                {b.status === "Pending Owner Review" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        openDecisionModal(
                          "booking",
                          b._id,
                          "Invite",
                          `Send booking invitation to ${b.tenantId?.fullName}`
                        )
                      }
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Send Invitation
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openDecisionModal(
                          "booking",
                          b._id,
                          "Reject",
                          `Reject booking request from ${b.tenantId?.fullName}`
                        )
                      }
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Visit Requests */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
          <Calendar className="h-5 w-5" />
          Paid Visit Requests
        </h2>
        {visits.length === 0 ? (
          <EmptyState
            title="No visit requests yet"
            description="Paid tenant visit requests will appear here for your approval."
          />
        ) : (
          <div className="space-y-3">
            {visits.map((v) => (
              <div
                key={v._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E8D2B5] bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-[#2B1D1B]">
                      {v.tenantId?.fullName} &rarr; {v.propertyId?.name}
                    </h3>
                    <span className="rounded-full bg-[#E8D2B5]/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#590907]">
                      {v.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5B58]">
                    Requested:{" "}
                    {new Date(v.preferredDate).toLocaleDateString("en-IN")} (
                    {v.preferredTimeWindow}) &bull; {v.tenantId?.email}
                  </p>
                  {v.tenantNotes && (
                    <p className="text-xs text-[#5C4D4B]">
                      Tenant note: {v.tenantNotes}
                    </p>
                  )}
                </div>

                {v.status === "Pending Owner Approval" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        openDecisionModal(
                          "visit",
                          v._id,
                          "Approved",
                          `Approve visit for ${v.tenantId?.fullName}`
                        )
                      }
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openDecisionModal(
                          "visit",
                          v._id,
                          "Rejected",
                          `Reject visit for ${v.tenantId?.fullName}`
                        )
                      }
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Properties List + Room & Bed Inventory Management */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#590907]">My Properties</h2>
        {properties.length === 0 ? (
          <EmptyState
            title="No properties listed yet"
            description={
              canListProperty
                ? "Click 'Add Property' above to submit your PG or Hostel."
                : "Complete your KYC first to unlock property listing."
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {properties.map((prop) => (
              <div
                key={prop._id}
                className="rounded-2xl border border-[#E8D2B5] bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-2 font-bold text-[#2B1D1B]">
                      <Building2 className="h-4 w-4 text-[#590907]" />
                      {prop.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#6B5B58]">
                      {prop.category} &bull; {prop.address?.locality},{" "}
                      {prop.address?.city}
                    </p>
                    <p className="mt-1 text-xs text-[#5C4D4B]">
                      Rent: ₹{prop.minRent || 0} - ₹{prop.maxRent || 0} &bull;{" "}
                      {prop.totalAvailableBeds || 0} beds open
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8D2B5]/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#590907]">
                    <CheckCircle2 className="h-3 w-3" />
                    {prop.listingStatus}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[#E8D2B5]/60 pt-3">
                  <button
                    type="button"
                    onClick={() => loadPropertyRooms(prop)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#590907] px-3 py-1.5 text-xs font-semibold text-[#590907] hover:bg-[#590907] hover:text-white"
                  >
                    <BedDouble className="h-3.5 w-3.5" />
                    Manage Rooms &amp; Beds
                  </button>
                  {prop.listingStatus === "Published" && (
                    <Link
                      to={`/properties/${prop._id}`}
                      className="rounded-lg border border-[#E8D2B5] px-3 py-1.5 text-xs font-semibold text-[#6B5B58] hover:bg-[#FAF7F2]"
                    >
                      View Public Page
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Room & Bed Inventory Drawer */}
        {activePropertyForRooms && (
          <div className="rounded-2xl border border-[#590907]/30 bg-white p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-[#590907]">
                  <BedDouble className="h-5 w-5" />
                  Rooms &amp; Beds — {activePropertyForRooms.name}
                </h3>
                <p className="text-xs text-[#6B5B58]">
                  Add room configurations or update bed availability and monthly rent.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePropertyForRooms(null)}
                className="rounded-lg p-1.5 text-[#6B5B58] hover:bg-[#FAF7F2]"
                aria-label="Close room manager"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {roomsLoading ? (
              <LoadingState message="Loading rooms..." />
            ) : rooms.length === 0 ? (
              <EmptyState title="No rooms configured yet" />
            ) : (
              <div className="space-y-3">
                {rooms.map((room) => (
                  <div
                    key={room._id}
                    className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-4"
                  >
                    {editingRoomId === room._id ? (
                      <div className="grid gap-3 sm:grid-cols-5 items-end">
                        <div>
                          <label className="block text-[11px] font-semibold">
                            Total Beds
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={editRoomValues.totalBeds}
                            onChange={(e) =>
                              setEditRoomValues({
                                ...editRoomValues,
                                totalBeds: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold">
                            Available Beds
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={editRoomValues.availableBeds}
                            onChange={(e) =>
                              setEditRoomValues({
                                ...editRoomValues,
                                availableBeds: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold">
                            Rent (₹/mo)
                          </label>
                          <input
                            type="number"
                            min={500}
                            value={editRoomValues.monthlyRent}
                            onChange={(e) =>
                              setEditRoomValues({
                                ...editRoomValues,
                                monthlyRent: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold">
                            Deposit (₹)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={editRoomValues.securityDeposit}
                            onChange={(e) =>
                              setEditRoomValues({
                                ...editRoomValues,
                                securityDeposit: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveRoomEdit(room._id)}
                            className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingRoomId(null)}
                            className="rounded-lg border border-[#E8D2B5] bg-white px-3 py-1.5 text-xs font-semibold text-[#6B5B58]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                          <p className="font-bold text-[#2B1D1B]">
                            {room.roomType}
                            {room.label ? ` (${room.label})` : ""}
                          </p>
                          <p className="text-xs text-[#6B5B58]">
                            Beds: {room.availableBeds} / {room.totalBeds} open &bull;
                            Rent: ₹{room.monthlyRent}/mo &bull; Deposit: ₹
                            {room.securityDeposit || 0}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => startEditRoom(room)}
                          className="self-start rounded-lg border border-[#E8D2B5] bg-white px-3 py-1.5 text-xs font-semibold text-[#590907] hover:bg-[#E8D2B5]/30"
                        >
                          Edit Availability / Rent
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Add New Room Form */}
            <form
              onSubmit={handleAddRoom}
              className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2]/60 p-4 space-y-3"
            >
              <h4 className="text-xs font-bold uppercase tracking-wide text-[#590907]">
                Add Another Room Type
              </h4>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-semibold">
                    Room Type
                  </label>
                  <input
                    type="text"
                    required
                    value={roomForm.roomType}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, roomType: e.target.value })
                    }
                    placeholder="e.g. Single, Triple Sharing"
                    className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold">
                    Label (optional)
                  </label>
                  <input
                    type="text"
                    value={roomForm.label}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, label: e.target.value })
                    }
                    placeholder="e.g. Wing A"
                    className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold">
                    Monthly Rent (₹)
                  </label>
                  <input
                    type="number"
                    min={500}
                    required
                    value={roomForm.monthlyRent}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, monthlyRent: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold">
                    Security Deposit (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={roomForm.securityDeposit}
                    onChange={(e) =>
                      setRoomForm({
                        ...roomForm,
                        securityDeposit: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold">
                    Total Beds
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={roomForm.totalBeds}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, totalBeds: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold">
                    Available Beds
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={roomForm.availableBeds}
                    onChange={(e) =>
                      setRoomForm({
                        ...roomForm,
                        availableBeds: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#E8D2B5] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#2B1D1B]">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={roomForm.isAc}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, isAc: e.target.checked })
                    }
                    className="accent-[#590907]"
                  />
                  AC Room
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={roomForm.hasAttachedBathroom}
                    onChange={(e) =>
                      setRoomForm({
                        ...roomForm,
                        hasAttachedBathroom: e.target.checked,
                      })
                    }
                    className="accent-[#590907]"
                  />
                  Attached Bathroom
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={roomForm.isFurnished}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, isFurnished: e.target.checked })
                    }
                    className="accent-[#590907]"
                  />
                  Furnished
                </label>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#590907] px-4 py-2 text-xs font-semibold text-white hover:bg-[#420605]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Room
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Owner Payment History */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
          <CreditCard className="h-5 w-5" />
          Payment Records
        </h2>
        {payments.length === 0 ? (
          <EmptyState title="No payment records for your properties yet" />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E8D2B5] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E8D2B5] bg-[#FAF7F2] text-[#590907]">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Tenant</th>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Purpose</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D2B5]/50">
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3 font-mono">{p.cashfreeOrderId}</td>
                    <td className="px-4 py-3">{p.userId?.fullName || "-"}</td>
                    <td className="px-4 py-3">{p.propertyId?.name || "-"}</td>
                    <td className="px-4 py-3">{p.purpose}</td>
                    <td className="px-4 py-3 font-semibold">₹{p.amount}</td>
                    <td className="px-4 py-3">{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <NotificationCenter />

      {/* Decision Remarks Modal */}
      {decisionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={submitDecision}
            className="w-full max-w-md rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-lg space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#590907]">
                {decisionModal.label}
              </h3>
              <button
                type="button"
                onClick={() => setDecisionModal(null)}
                className="rounded-lg p-1 text-[#6B5B58] hover:bg-[#FAF7F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2B1D1B]">
                Optional Note / Remarks for Tenant
              </label>
              <textarea
                rows={3}
                value={decisionNotes}
                onChange={(e) => setDecisionNotes(e.target.value)}
                placeholder="Add visit instructions, timing notes, or remarks..."
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDecisionModal(null)}
                className="rounded-xl border border-[#E8D2B5] px-4 py-2 text-xs font-semibold text-[#6B5B58]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingDecision}
                className="rounded-xl bg-[#590907] px-4 py-2 text-xs font-semibold text-white hover:bg-[#420605] disabled:opacity-60"
              >
                {submittingDecision ? "Submitting..." : "Confirm"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

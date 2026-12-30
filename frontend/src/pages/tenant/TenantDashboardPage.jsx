import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, CheckCircle2, CreditCard, Home } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { getFriendlyErrorMessage } from "../../utils/security";
import NotificationCenter from "../../components/common/NotificationCenter";
import Button, { getButtonClasses } from "../../components/ui/Button";
import ReflectiveSheenCard from "../../components/ui/ReflectiveSheen";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../../components/common/StateFeedback";

export default function TenantDashboardPage() {
  const { user } = useAuth();
  const [visits, setVisits] = useState([]);
  const [payments, setPayments] = useState([]);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [pendingBookingOrder, setPendingBookingOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [vRes, pRes, bRes] = await Promise.all([
        api.get("/visits/my"),
        api.get("/payments/my"),
        api.get("/bookings/my"),
      ]);
      setVisits(vRes.data?.data?.visits || []);
      setPayments(pRes.data?.data?.payments || []);
      setBookingRequests(bRes.data?.data?.requests || []);
      setInvitations(bRes.data?.data?.invitations || []);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Failed to load your dashboard."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancelVisit = async (visitId) => {
    try {
      await api.patch(`/visits/${visitId}/cancel`, {
        reason: "Cancelled by tenant",
      });
      loadData();
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Could not cancel visit."));
    }
  };

  const handleAcceptInvitation = async (invitationId) => {
    setError("");
    try {
      const res = await api.post(`/bookings/invitations/${invitationId}/accept`);
      setPendingBookingOrder(res.data?.data);
    } catch (err) {
      setError(
        getFriendlyErrorMessage(err, "Could not initiate booking payment.")
      );
    }
  };

  const handleVerifyBookingPayment = async () => {
    if (!pendingBookingOrder?.orderId) return;
    setError("");
    try {
      await api.post("/bookings/verify-payment", {
        orderId: pendingBookingOrder.orderId,
      });
      setPendingBookingOrder(null);
      loadData();
    } catch (err) {
      setError(
        getFriendlyErrorMessage(err, "Booking payment verification failed.")
      );
    }
  };

  const handleDeclineInvitation = async (invitationId) => {
    try {
      await api.post(`/bookings/invitations/${invitationId}/decline`);
      loadData();
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Could not decline invitation."));
    }
  };

  if (loading) return <LoadingState message="Loading your dashboard..." />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#590907]">
            Welcome, {user?.fullName}
          </h1>
          <p className="mt-1 text-sm text-[#6B5B58]">
            Track your ₹9 visits, owner booking invitations, payments, and
            notifications.
          </p>
        </div>
        <Link
          to="/"
          className={getButtonClasses({ variant: "primary", size: "md" })}
        >
          Browse Properties
        </Link>
      </div>

      {error && <ErrorState message={error} onRetry={loadData} />}

      {pendingBookingOrder && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 space-y-2">
          <p className="text-sm font-bold text-emerald-900">
            Booking Payment Order Ready: <code>{pendingBookingOrder.orderId}</code>
          </p>
          <p className="text-xs text-emerald-800">
            Total Payable (1st Month Rent + Security Deposit):{" "}
            <strong>₹{pendingBookingOrder.amount}</strong> &bull; Mode:{" "}
            <strong>{pendingBookingOrder.mode}</strong>
          </p>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleVerifyBookingPayment}
            className="bg-emerald-700 hover:bg-emerald-800"
          >
            Complete &amp; Verify Booking Payment
          </Button>
        </div>
      )}

      {/* Booking Invitations */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
          <CheckCircle2 className="h-5 w-5" />
          Booking Invitations
        </h2>
        {invitations.length === 0 ? (
          <EmptyState
            title="No booking invitations yet"
            description="When an Owner approves your booking request, your invitation will appear here."
          />
        ) : (
          <div className="space-y-3">
            {invitations.map((inv) => (
              <ReflectiveSheenCard
                key={inv._id}
                className="flex flex-col justify-between gap-3 rounded-2xl p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="rs-property-card-title font-bold text-[#2B1D1B]">
                      {inv.propertyId?.name} ({inv.roomId?.roomType})
                    </h3>
                    <span className="rounded-full bg-[#E8D2B5]/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#590907]">
                      {inv.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5B58]">
                    1st Month Rent: ₹{inv.firstMonthRent} + Security Deposit: ₹
                    {inv.securityDeposit} ={" "}
                    <strong className="text-[#590907]">
                      Total ₹{inv.totalPayableAmount}
                    </strong>
                  </p>
                </div>

                {inv.status === "Pending" && (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => handleAcceptInvitation(inv._id)}
                      className="tabular-nums"
                    >
                      Accept &amp; Pay ₹{inv.totalPayableAmount}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleDeclineInvitation(inv._id)}
                      className="border-[#E8D2B5] text-[#6B5B58]"
                    >
                      Decline
                    </Button>
                  </div>
                )}
              </ReflectiveSheenCard>
            ))}
          </div>
        )}
      </section>

      {/* My Booking Requests */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
          <Home className="h-5 w-5" />
          My Booking Requests
        </h2>
        {bookingRequests.length === 0 ? (
          <EmptyState title="No booking requests submitted yet" />
        ) : (
          <div className="space-y-3">
            {bookingRequests.map((b) => (
              <ReflectiveSheenCard
                key={b._id}
                className="flex flex-col justify-between gap-2 rounded-2xl p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="rs-property-card-title font-bold text-[#2B1D1B]">
                    {b.propertyId?.name} &bull; {b.roomId?.roomType}
                  </p>
                  <p className="text-xs text-[#6B5B58]">
                    Move-in:{" "}
                    {new Date(b.moveInDate).toLocaleDateString("en-IN")} &bull;{" "}
                    {b.stayDurationMonths} months
                  </p>
                </div>
                <span className="self-start rounded-full bg-[#E8D2B5]/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#590907]">
                  {b.status}
                </span>
              </ReflectiveSheenCard>
            ))}
          </div>
        )}
      </section>

      {/* My Visit Requests */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
          <Calendar className="h-5 w-5" />
          My Visit Requests
        </h2>

        {visits.length === 0 ? (
          <EmptyState
            title="No visit requests yet"
            description="Open any verified PG or Hostel to request a visit for ₹9."
          />
        ) : (
          <div className="space-y-3">
            {visits.map((v) => (
              <ReflectiveSheenCard
                key={v._id}
                className="flex flex-col justify-between gap-3 rounded-2xl p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="rs-property-card-title font-bold text-[#2B1D1B]">
                      {v.propertyId?.name || "Property"}
                    </h3>
                    <span className="rounded-full bg-[#E8D2B5]/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#590907]">
                      {v.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5B58]">
                    Preferred:{" "}
                    {new Date(v.preferredDate).toLocaleDateString("en-IN")} (
                    {v.preferredTimeWindow})
                  </p>
                  {v.ownerNotes && (
                    <p className="text-xs text-[#5C4D4B]">
                      Owner note: {v.ownerNotes}
                    </p>
                  )}
                </div>

                {["Awaiting Payment", "Pending Owner Approval"].includes(
                  v.status
                ) && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleCancelVisit(v._id)}
                    className="border-[#E8D2B5] text-[#590907]"
                  >
                    Cancel Visit
                  </Button>
                )}
              </ReflectiveSheenCard>
            ))}
          </div>
        )}
      </section>

      {/* Payment History */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
          <CreditCard className="h-5 w-5" />
          Payment History
        </h2>

        {payments.length === 0 ? (
          <EmptyState title="No payment records yet" />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E8D2B5] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E8D2B5] bg-[#FAF7F2] text-[#590907]">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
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
                    <td className="px-4 py-3">{p.propertyId?.name || "-"}</td>
                    <td className="px-4 py-3">{p.purpose}</td>
                    <td className="px-4 py-3 font-semibold tabular-nums">₹{p.amount}</td>
                    <td className="px-4 py-3">{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <NotificationCenter />
    </div>
  );
}

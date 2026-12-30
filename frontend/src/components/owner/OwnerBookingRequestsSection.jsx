import { Home } from "lucide-react";
import Button from "../ui/Button";
import { EmptyState } from "../common/StateFeedback";

export default function OwnerBookingRequestsSection({
  bookingRequests,
  onOpenDecision,
}) {
  return (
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
                <p className="text-xs text-[#6B5B58] tabular-nums">
                  Move-in: {new Date(b.moveInDate).toLocaleDateString("en-IN")}{" "}
                  &bull; Rent: ₹{b.monthlyRentSnapshot} + Deposit: ₹
                  {b.securityDepositSnapshot}
                </p>
              </div>

              {b.status === "Pending Owner Review" && (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      onOpenDecision(
                        "booking",
                        b._id,
                        "Invite",
                        `Send booking invitation to ${b.tenantId?.fullName}`
                      )
                    }
                    className="min-h-[44px] sm:min-h-0 bg-emerald-700 hover:bg-emerald-800"
                  >
                    Send Invitation
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() =>
                      onOpenDecision(
                        "booking",
                        b._id,
                        "Reject",
                        `Reject booking request from ${b.tenantId?.fullName}`
                      )
                    }
                    className="min-h-[44px] sm:min-h-0 bg-red-600 hover:bg-red-700"
                  >
                    Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

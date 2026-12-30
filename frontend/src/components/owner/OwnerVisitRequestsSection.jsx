import { Calendar } from "lucide-react";
import Button from "../ui/Button";
import { EmptyState } from "../common/StateFeedback";

export default function OwnerVisitRequestsSection({
  visits,
  onOpenDecision,
}) {
  return (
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
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      onOpenDecision(
                        "visit",
                        v._id,
                        "Approved",
                        `Approve visit for ${v.tenantId?.fullName}`
                      )
                    }
                    className="min-h-[44px] sm:min-h-0 bg-emerald-700 hover:bg-emerald-800"
                  >
                    Approve
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() =>
                      onOpenDecision(
                        "visit",
                        v._id,
                        "Rejected",
                        `Reject visit for ${v.tenantId?.fullName}`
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

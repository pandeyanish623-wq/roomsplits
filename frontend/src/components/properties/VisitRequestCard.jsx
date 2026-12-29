import { Link } from "react-router-dom";
import { Calendar } from "lucide-react";
import Button, { getButtonClasses } from "../ui/Button";
import ReflectiveCard from "../ui/ReflectiveCard";

export default function VisitRequestCard({
  user,
  visitForm,
  onVisitFormChange,
  visitOrder,
  visitError,
  submittingVisit,
  onRequestVisit,
  onVerifyPayment,
}) {
  return (
    <aside className="lg:col-span-4">
      <div className="sticky top-20">
        <ReflectiveCard
          theme="roomsplits"
          tint="#E8D2B5"
          width="100%"
          height="auto"
          radius={24}
          webcam={false}
          enableTilt={false}
          metalness={0.5}
          roughness={0.38}
          warp={0.3}
          shine={0.55}
          glare={0.42}
          className="p-6"
        >
          <div className="space-y-4">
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
            className={getButtonClasses({
              variant: "primary",
              size: "md",
              className: "w-full",
            })}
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
            <p className="text-xs text-[#5C4D4B] tabular-nums">
              Mode: <strong>{visitOrder.mode}</strong> &bull; Amount:{" "}
              <strong>₹{visitOrder.amount}</strong>
            </p>
            <Button
              type="button"
              variant="primary"
              size="md"
              isLoading={submittingVisit}
              onClick={onVerifyPayment}
              className="w-full bg-emerald-700 hover:bg-emerald-800"
            >
              {submittingVisit
                ? "Verifying Payment..."
                : "Complete & Verify ₹9 Payment"}
            </Button>
          </div>
        ) : (
          <form onSubmit={onRequestVisit} className="space-y-3">
            <div>
              <label htmlFor="visit-preferred-date" className="block text-xs font-semibold text-[#2B1D1B]">
                Preferred Visit Date
              </label>
              <input
                id="visit-preferred-date"
                type="date"
                required
                value={visitForm.preferredDate}
                onChange={(e) =>
                  onVisitFormChange({
                    ...visitForm,
                    preferredDate: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#590907]/40"
              />
            </div>

            <div>
              <label htmlFor="visit-time-window" className="block text-xs font-semibold text-[#2B1D1B]">
                Preferred Time Window
              </label>
              <select
                id="visit-time-window"
                value={visitForm.preferredTimeWindow}
                onChange={(e) =>
                  onVisitFormChange({
                    ...visitForm,
                    preferredTimeWindow: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#590907]/40"
              >
                <option value="10:00 AM - 12:00 PM">10:00 AM - 12:00 PM</option>
                <option value="12:00 PM - 02:00 PM">12:00 PM - 02:00 PM</option>
                <option value="03:00 PM - 05:00 PM">03:00 PM - 05:00 PM</option>
                <option value="05:00 PM - 07:00 PM">05:00 PM - 07:00 PM</option>
              </select>
            </div>

            <div>
              <label htmlFor="visit-tenant-notes" className="block text-xs font-semibold text-[#2B1D1B]">
                Notes for Owner (optional)
              </label>
              <textarea
                id="visit-tenant-notes"
                rows={2}
                value={visitForm.tenantNotes}
                onChange={(e) =>
                  onVisitFormChange({
                    ...visitForm,
                    tenantNotes: e.target.value,
                  })
                }
                placeholder="Interested in double-sharing room..."
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#590907]/40"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={submittingVisit}
              className="w-full"
            >
              {submittingVisit
                ? "Creating Order..."
                : "Pay ₹9 & Request Visit"}
            </Button>
          </form>
          )}
          </div>
        </ReflectiveCard>
      </div>
    </aside>
  );
}

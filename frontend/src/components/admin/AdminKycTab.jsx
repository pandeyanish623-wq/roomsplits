import { FileText } from "lucide-react";
import { EmptyState } from "../common/StateFeedback";

export default function AdminKycTab({
  kycs,
  onSelectKyc,
  onOpenActionModal,
}) {
  return (
    <div className="space-y-4">
      {kycs.length === 0 ? (
        <EmptyState title="No KYC submissions yet" />
      ) : (
        kycs.map((k) => (
          <div
            key={k._id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8D2B5] bg-white p-5 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-[#2B1D1B]">{k.legalName}</h3>
                <span className="rounded-full bg-[#E8D2B5]/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#590907]">
                  {k.status}
                </span>
              </div>
              <p className="text-xs text-[#6B5B58]">
                {k.ownerId?.email} &bull; Phone: {k.contactPhone}
              </p>
              <p className="text-xs text-[#5C4D4B]">
                PAN: <code>{k.panMasked}</code> &bull; Aadhaar Last 4:{" "}
                <code>XXXX-XXXX-{k.aadhaarLast4}</code>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectKyc(k)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E8D2B5] px-3 py-1.5 text-xs font-semibold text-[#590907] hover:bg-[#FAF7F2]"
              >
                <FileText className="h-3.5 w-3.5" />
                View Full Details
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenActionModal({
                    kind: "kyc",
                    id: k._id,
                    decision: "Verified",
                    title: `Verify KYC for ${k.legalName}`,
                  })
                }
                className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenActionModal({
                    kind: "kyc",
                    id: k._id,
                    decision: "Correction Required",
                    title: `Request KYC Correction — ${k.legalName}`,
                  })
                }
                className="rounded-lg bg-[#E8D2B5] px-3 py-1.5 text-xs font-semibold text-[#590907]"
              >
                Request Correction
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenActionModal({
                    kind: "kyc",
                    id: k._id,
                    decision: "Rejected",
                    title: `Reject KYC — ${k.legalName}`,
                  })
                }
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Reject
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

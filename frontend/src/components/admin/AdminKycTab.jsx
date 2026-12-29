import { FileText } from "lucide-react";
import Button from "../ui/Button";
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
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onSelectKyc(k)}
                className="min-h-[44px] sm:min-h-0 border-[#E8D2B5] text-[#590907]"
              >
                <FileText className="h-3.5 w-3.5" />
                View Full Details
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() =>
                  onOpenActionModal({
                    kind: "kyc",
                    id: k._id,
                    decision: "Verified",
                    title: `Verify KYC for ${k.legalName}`,
                  })
                }
                className="min-h-[44px] sm:min-h-0 bg-emerald-700 hover:bg-emerald-800"
              >
                Approve
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  onOpenActionModal({
                    kind: "kyc",
                    id: k._id,
                    decision: "Correction Required",
                    title: `Request KYC Correction — ${k.legalName}`,
                  })
                }
                className="min-h-[44px] sm:min-h-0 border-transparent bg-[#E8D2B5] text-[#590907] hover:bg-[#DEC29E]"
              >
                Request Correction
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() =>
                  onOpenActionModal({
                    kind: "kyc",
                    id: k._id,
                    decision: "Rejected",
                    title: `Reject KYC — ${k.legalName}`,
                  })
                }
                className="min-h-[44px] sm:min-h-0 bg-red-600 hover:bg-red-700"
              >
                Reject
              </Button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

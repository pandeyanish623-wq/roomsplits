import { X } from "lucide-react";

export default function OwnerDecisionModal({
  decisionModal,
  decisionNotes,
  onDecisionNotesChange,
  submittingDecision,
  onClose,
  onSubmit,
}) {
  if (!decisionModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-lg space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#590907]">
            {decisionModal.label}
          </h3>
          <button
            type="button"
            onClick={onClose}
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
            onChange={(e) => onDecisionNotesChange(e.target.value)}
            placeholder="Add visit instructions, timing notes, or remarks..."
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs"
          />
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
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
  );
}

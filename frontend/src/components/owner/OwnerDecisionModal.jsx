import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import Button from "../ui/Button";

export default function OwnerDecisionModal({
  decisionModal,
  decisionNotes,
  onDecisionNotesChange,
  submittingDecision,
  onClose,
  onSubmit,
}) {
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = Boolean(decisionModal);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement;
    dialogRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCloseRef.current?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (
        previousFocusRef.current &&
        previousFocusRef.current.isConnected &&
        typeof previousFocusRef.current.focus === "function"
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  if (!decisionModal) return null;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-decision-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 focus:outline-none"
    >
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-lg space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 id="owner-decision-modal-title" className="text-base font-bold text-[#590907]">
            {decisionModal.label}
          </h3>
          <Button
            type="button"
            variant="icon"
            size="sm"
            onClick={onClose}
            aria-label="Close modal"
            className="bg-transparent text-[#6B5B58] hover:bg-[#FAF7F2]"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div>
          <label htmlFor="owner-decision-notes" className="block text-xs font-semibold text-[#2B1D1B]">
            Optional Note / Remarks for Tenant
          </label>
          <textarea
            id="owner-decision-notes"
            rows={3}
            value={decisionNotes}
            onChange={(e) => onDecisionNotesChange(e.target.value)}
            placeholder="Add visit instructions, timing notes, or remarks..."
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            className="border-[#E8D2B5] text-[#6B5B58]"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={submittingDecision}
          >
            {submittingDecision ? "Submitting..." : "Confirm"}
          </Button>
        </div>
      </form>
    </div>
  );
}

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import api from "../../services/api";
import Button from "../ui/Button";

export default function AdminKycDetailsModal({
  selectedKyc,
  onClose,
  onOpenActionModal,
}) {
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = Boolean(selectedKyc);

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

  if (!selectedKyc) return null;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-kyc-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4 focus:outline-none"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="admin-kyc-modal-title" className="text-lg font-bold text-[#590907]">
              Owner KYC Details — {selectedKyc.legalName}
            </h3>
            <p className="text-xs text-[#6B5B58]">
              Status:{" "}
              <span className="font-semibold text-[#590907]">
                {selectedKyc.status}
              </span>{" "}
              &bull; Submitted:{" "}
              {selectedKyc.createdAt
                ? new Date(selectedKyc.createdAt).toLocaleString("en-IN")
                : "-"}
            </p>
          </div>
          <Button
            type="button"
            variant="icon"
            size="sm"
            onClick={onClose}
            aria-label="Close KYC details"
            className="bg-transparent text-[#6B5B58] hover:bg-[#FAF7F2]"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid gap-3 rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-4 text-xs sm:grid-cols-2">
          <div>
            <p className="font-semibold text-[#590907]">
              Account &amp; Contact
            </p>
            <p>Account Name: {selectedKyc.ownerId?.fullName || "-"}</p>
            <p>Email: {selectedKyc.ownerId?.email || "-"}</p>
            <p>Contact Phone: {selectedKyc.contactPhone || "-"}</p>
          </div>
          <div>
            <p className="font-semibold text-[#590907]">Address</p>
            <p>{selectedKyc.address?.line1}</p>
            <p>
              {selectedKyc.address?.city}, {selectedKyc.address?.state} -{" "}
              {selectedKyc.address?.pinCode}
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#590907]">Identity Numbers</p>
            <p>
              PAN (Masked): <code>{selectedKyc.panMasked || "-"}</code>
            </p>
            <p>
              Aadhaar Last 4:{" "}
              <code>XXXX-XXXX-{selectedKyc.aadhaarLast4 || "-"}</code>
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#590907]">Bank Details</p>
            <p>Holder: {selectedKyc.bankDetails?.accountHolderName || "-"}</p>
            <p>
              Account:{" "}
              <code>{selectedKyc.bankDetails?.accountNumberMasked || "-"}</code>
            </p>
            <p>
              IFSC: <code>{selectedKyc.bankDetails?.ifscCode || "-"}</code>
            </p>
          </div>
        </div>

        {selectedKyc.reviewRemarks && (
          <div className="rounded-xl border border-[#E8D2B5] bg-amber-50 p-3 text-xs text-[#2B1D1B]">
            <span className="font-semibold text-[#590907]">
              Review Remarks:
            </span>{" "}
            {selectedKyc.reviewRemarks}
          </div>
        )}

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#590907]">
            Submitted KYC Documents &amp; Photos
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                key: "profilePhoto",
                label: "Profile Photo",
                data: selectedKyc.profilePhoto,
              },
              {
                key: "aadhaarPhoto",
                label: "Aadhaar Card Photo",
                data: selectedKyc.aadhaarPhoto,
              },
              {
                key: "panPhoto",
                label: "PAN Card Photo",
                data: selectedKyc.panPhoto,
              },
            ].map((item) => {
              const fileUrl = `${api.defaults.baseURL}/admin/kyc/${selectedKyc._id}/file/${item.key}`;
              return (
                <div
                  key={item.key}
                  className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-3 text-xs space-y-2"
                >
                  <p className="font-semibold text-[#2B1D1B]">{item.label}</p>
                  {item.data?.publicId ? (
                    <>
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block"
                      >
                        <img
                          src={fileUrl}
                          alt={item.label}
                          loading="lazy"
                          decoding="async"
                          className="h-28 w-full rounded-lg border border-[#E8D2B5] bg-white object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      </a>
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-semibold text-[#590907] underline"
                      >
                        Open Full File
                      </a>
                    </>
                  ) : (
                    <p className="text-[#6B5B58]">Not uploaded</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-[#E8D2B5] pt-4">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              const target = selectedKyc;
              onClose();
              onOpenActionModal({
                kind: "kyc",
                id: target._id,
                decision: "Verified",
                title: `Verify KYC for ${target.legalName}`,
              });
            }}
            className="bg-emerald-700 hover:bg-emerald-800"
          >
            Approve KYC
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              const target = selectedKyc;
              onClose();
              onOpenActionModal({
                kind: "kyc",
                id: target._id,
                decision: "Correction Required",
                title: `Request KYC Correction — ${target.legalName}`,
              });
            }}
            className="border-transparent bg-[#E8D2B5] text-[#590907] hover:bg-[#DEC29E]"
          >
            Request Correction
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => {
              const target = selectedKyc;
              onClose();
              onOpenActionModal({
                kind: "kyc",
                id: target._id,
                decision: "Rejected",
                title: `Reject KYC — ${target.legalName}`,
              });
            }}
            className="bg-red-600 hover:bg-red-700"
          >
            Reject KYC
          </Button>
        </div>
      </div>
    </div>
  );
}

import { X } from "lucide-react";
import api from "../../services/api";

export default function AdminPropertyDetailsModal({
  selectedPropertyDetails,
  onClose,
  onOpenActionModal,
}) {
  if (!selectedPropertyDetails) return null;

  const {
    property: p,
    rooms = [],
    documents = [],
    termsAcceptance,
  } = selectedPropertyDetails;
  const coords = p.location?.coordinates || [];
  const lng = coords[0];
  const lat = coords[1];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#590907]">
              {p.name} ({p.category} &bull; {p.occupancyCategory})
            </h3>
            <p className="text-xs text-[#6B5B58]">
              Status:{" "}
              <span className="font-semibold text-[#590907]">
                {p.verificationStatus} / {p.listingStatus}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#6B5B58] hover:bg-[#FAF7F2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-3 rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-4 text-xs sm:grid-cols-2">
          <div>
            <p className="font-semibold text-[#590907]">Owner Details</p>
            <p>Name: {p.ownerId?.fullName || "-"}</p>
            <p>Email: {p.ownerId?.email || "-"}</p>
            <p>Phone: {p.ownerId?.phone || "-"}</p>
          </div>
          <div>
            <p className="font-semibold text-[#590907]">
              Address &amp; Exact Coordinates
            </p>
            <p>
              {p.address?.line1}
              {p.address?.line2 ? `, ${p.address.line2}` : ""}
            </p>
            {p.address?.landmark && <p>Landmark: {p.address.landmark}</p>}
            <p>
              {p.address?.locality}, {p.address?.city}, {p.address?.state} -{" "}
              {p.address?.pinCode}
            </p>
            <p className="mt-1">
              Lat: <code>{lat ?? "-"}</code>, Lng: <code>{lng ?? "-"}</code>{" "}
              {lat != null && lng != null && (
                <a
                  href={`https://www.google.com/maps?q=${lat},${lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#590907] underline"
                >
                  View on Map
                </a>
              )}
            </p>
          </div>
        </div>

        <div className="space-y-1 text-xs text-[#2B1D1B]">
          <p className="font-semibold text-[#590907]">Description</p>
          <p className="rounded-xl border border-[#E8D2B5]/70 bg-white p-3 text-[#5C4D4B]">
            {p.description}
          </p>
        </div>

        <div className="grid gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-xl border border-[#E8D2B5] p-3">
            <p className="font-semibold text-[#590907]">Amenities</p>
            <p className="mt-1 text-[#5C4D4B]">
              {p.amenities?.length ? p.amenities.join(", ") : "None listed"}
            </p>
          </div>
          <div className="rounded-xl border border-[#E8D2B5] p-3">
            <p className="font-semibold text-[#590907]">Food &amp; Rules</p>
            <p className="mt-1 text-[#5C4D4B]">
              Food:{" "}
              {p.food?.available
                ? `${p.food.planType || "Available"} (₹${
                    p.food.monthlyCharge || 0
                  }/mo)`
                : "Not included"}
            </p>
            {p.rules?.gateTiming && <p>Gate Timing: {p.rules.gateTiming}</p>}
            {p.rules?.visitorPolicy && (
              <p>Visitors: {p.rules.visitorPolicy}</p>
            )}
          </div>
          <div className="rounded-xl border border-[#E8D2B5] p-3">
            <p className="font-semibold text-[#590907]">Terms Acceptance</p>
            <p className="mt-1 text-[#5C4D4B]">
              {termsAcceptance
                ? `v${termsAcceptance.termsVersion} (${termsAcceptance.submissionReference})`
                : "Not recorded"}
            </p>
          </div>
        </div>

        {p.photos?.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#590907]">
              Property Photos ({p.photos.length})
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {p.photos.map((photo, idx) => (
                <a key={idx} href={photo.url} target="_blank" rel="noreferrer">
                  <img
                    src={photo.url}
                    alt={`${p.name} ${idx + 1}`}
                    className="h-24 w-full rounded-lg border border-[#E8D2B5] object-cover"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#590907]">
            Rooms &amp; Bed Inventory ({rooms.length})
          </p>
          {rooms.length === 0 ? (
            <p className="text-xs text-[#6B5B58]">No rooms found.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E8D2B5]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-[#590907]">
                  <tr>
                    <th className="px-3 py-2">Room Type</th>
                    <th className="px-3 py-2">Beds (Avail/Total)</th>
                    <th className="px-3 py-2">Rent</th>
                    <th className="px-3 py-2">Deposit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D2B5]/50">
                  {rooms.map((r) => (
                    <tr key={r._id}>
                      <td className="px-3 py-2 font-medium">{r.roomType}</td>
                      <td className="px-3 py-2">
                        {r.availableBeds} / {r.totalBeds}
                      </td>
                      <td className="px-3 py-2">₹{r.monthlyRent}</td>
                      <td className="px-3 py-2">₹{r.securityDeposit || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#590907]">
            Ownership Documents ({documents.length})
          </p>
          {documents.length === 0 ? (
            <p className="text-xs text-[#6B5B58]">
              No ownership documents uploaded.
            </p>
          ) : (
            <ul className="space-y-1 rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-3 text-xs">
              {documents.map((doc) => (
                <li
                  key={doc._id}
                  className="flex items-center justify-between gap-2"
                >
                  <span>
                    {doc.documentType}: {doc.fileName}
                  </span>
                  <a
                    href={`${api.defaults.baseURL}/admin/properties/documents/${doc._id}/file`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#590907] underline"
                  >
                    Open / Download
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-[#E8D2B5] pt-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenActionModal({
                kind: "property",
                id: p._id,
                decision: "Verified",
                title: `Approve & Publish ${p.name}`,
              });
            }}
            className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            Approve &amp; Publish
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenActionModal({
                kind: "property",
                id: p._id,
                decision: "Correction Required",
                title: `Request Property Correction — ${p.name}`,
              });
            }}
            className="rounded-lg bg-[#E8D2B5] px-3.5 py-2 text-xs font-semibold text-[#590907]"
          >
            Request Correction
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenActionModal({
                kind: "property",
                id: p._id,
                decision: "Rejected",
                title: `Reject Property — ${p.name}`,
              });
            }}
            className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            Reject Property
          </button>
        </div>
      </div>
    </div>
  );
}

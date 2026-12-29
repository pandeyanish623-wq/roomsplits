import { Building2, FileText } from "lucide-react";
import api from "../../services/api";
import { EmptyState } from "../common/StateFeedback";

export default function AdminPropertiesTab({
  properties,
  docsByProp,
  loadingPropertyDetails,
  onViewPropertyDetails,
  onViewPropertyDocs,
  onOpenActionModal,
}) {
  return (
    <div className="space-y-4">
      {properties.length === 0 ? (
        <EmptyState title="No properties submitted yet" />
      ) : (
        properties.map((p) => (
          <div
            key={p._id}
            className="rounded-2xl border border-[#E8D2B5] bg-white p-5 space-y-3"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-[#2B1D1B]">{p.name}</h3>
                  <span className="rounded-full bg-[#E8D2B5]/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#590907]">
                    {p.verificationStatus} / {p.listingStatus}
                  </span>
                </div>
                <p className="text-xs text-[#6B5B58]">
                  Owner: {p.ownerId?.fullName} ({p.ownerId?.email}) &bull;{" "}
                  {p.address?.locality}, {p.address?.city}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onViewPropertyDetails(p._id)}
                  disabled={loadingPropertyDetails}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E8D2B5] px-3 py-1.5 text-xs font-semibold text-[#590907] hover:bg-[#FAF7F2]"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  {loadingPropertyDetails ? "Loading..." : "View Full Details"}
                </button>
                <button
                  type="button"
                  onClick={() => onViewPropertyDocs(p._id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E8D2B5] px-3 py-1.5 text-xs font-semibold text-[#590907]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  View Docs
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenActionModal({
                      kind: "property",
                      id: p._id,
                      decision: "Verified",
                      title: `Approve & Publish ${p.name}`,
                    })
                  }
                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Approve &amp; Publish
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenActionModal({
                      kind: "property",
                      id: p._id,
                      decision: "Correction Required",
                      title: `Request Property Correction — ${p.name}`,
                    })
                  }
                  className="rounded-lg bg-[#E8D2B5] px-3 py-1.5 text-xs font-semibold text-[#590907]"
                >
                  Correction
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenActionModal({
                      kind: "property",
                      id: p._id,
                      decision: "Rejected",
                      title: `Reject Property — ${p.name}`,
                    })
                  }
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            </div>

            {docsByProp[p._id] && (
              <div className="rounded-xl bg-[#FAF7F2] p-3 text-xs text-[#5C4D4B]">
                <p className="font-semibold text-[#590907]">
                  Uploaded Ownership Documents (Access Logged):
                </p>
                {docsByProp[p._id].length === 0 ? (
                  <p className="mt-1">No documents found.</p>
                ) : (
                  <ul className="mt-1 list-disc pl-4 space-y-1">
                    {docsByProp[p._id].map((doc) => (
                      <li key={doc._id}>
                        {doc.documentType}: {doc.fileName} —{" "}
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
            )}
          </div>
        ))
      )}
    </div>
  );
}

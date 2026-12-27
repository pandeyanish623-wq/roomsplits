import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  Calendar,
  ClipboardList,
  CreditCard,
  FileText,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import api from "../../services/api";
import NotificationCenter from "../../components/common/NotificationCenter";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../../components/common/StateFeedback";

const TABS = [
  { id: "overview", label: "Overview", icon: ShieldCheck },
  { id: "kyc", label: "Owner KYC", icon: Users },
  { id: "properties", label: "Properties", icon: Building2 },
  { id: "visits", label: "Visits", icon: Calendar },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "users", label: "Users", icon: Users },
  { id: "logs", label: "Audit Logs", icon: ClipboardList },
];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [kycs, setKycs] = useState([]);
  const [properties, setProperties] = useState([]);
  const [visits, setVisits] = useState([]);
  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [docsByProp, setDocsByProp] = useState({});
  const [selectedKyc, setSelectedKyc] = useState(null);
  const [selectedPropertyDetails, setSelectedPropertyDetails] = useState(null);
  const [loadingPropertyDetails, setLoadingPropertyDetails] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  // Modal for admin remarks / suspension reason (replaces browser prompt)
  const [actionModal, setActionModal] = useState(null); // { kind: 'kyc'|'property'|'suspend', id, decision?, user?, title, defaultText }
  const [modalText, setModalText] = useState("");
  const [submittingAction, setSubmittingAction] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [sRes, kRes, pRes, vRes, payRes, uRes, lRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/kyc"),
        api.get("/admin/properties"),
        api.get("/visits/admin"),
        api.get("/payments/admin"),
        api.get("/admin/users"),
        api.get("/admin/audit-logs"),
      ]);
      setStats(sRes.data?.data || null);
      setKycs(kRes.data?.data?.kycs || []);
      setProperties(pRes.data?.data?.properties || []);
      setVisits(vRes.data?.data?.visits || []);
      setPayments(payRes.data?.data?.payments || []);
      setUsers(uRes.data?.data?.users || []);
      setLogs(lRes.data?.data?.logs || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load admin governance data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openActionModal = (config) => {
    setActionModal(config);
    setModalText(config.defaultText || "");
  };

  const handleConfirmAction = async (e) => {
    e.preventDefault();
    if (!actionModal) return;
    setSubmittingAction(true);
    setError("");
    try {
      if (actionModal.kind === "kyc") {
        await api.patch(`/admin/kyc/${actionModal.id}/review`, {
          decision: actionModal.decision,
          remarks: modalText,
        });
        setActionMessage(`Owner KYC marked ${actionModal.decision}.`);
      } else if (actionModal.kind === "property") {
        await api.patch(`/admin/properties/${actionModal.id}/review`, {
          decision: actionModal.decision,
          remarks: modalText,
        });
        setActionMessage(`Property marked ${actionModal.decision}.`);
      } else if (actionModal.kind === "suspend") {
        const nextState = !actionModal.user.isSuspended;
        await api.patch(`/admin/users/${actionModal.user._id}/suspend`, {
          isSuspended: nextState,
          reason: modalText,
        });
        setActionMessage(
          `${actionModal.user.email} ${nextState ? "suspended" : "unsuspended"}.`
        );
      }
      setActionModal(null);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to complete action.");
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleViewPropertyDocs = async (propertyId) => {
    try {
      const res = await api.get(`/admin/properties/${propertyId}/documents`);
      setDocsByProp((prev) => ({
        ...prev,
        [propertyId]: res.data?.data?.documents || [],
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load documents.");
    }
  };

  const handleViewPropertyDetails = async (propertyId) => {
    setLoadingPropertyDetails(true);
    setError("");
    try {
      const res = await api.get(`/admin/properties/${propertyId}`);
      setSelectedPropertyDetails(res.data?.data || null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load full property details."
      );
    } finally {
      setLoadingPropertyDetails(false);
    }
  };

  if (loading) return <LoadingState message="Loading Admin Dashboard..." />;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xs">
        <h1 className="text-2xl font-bold text-[#590907]">
          Admin Verification &amp; Governance
        </h1>
        <p className="mt-1 text-sm text-[#6B5B58]">
          Review Owner KYC, verify property ownership documents, control
          publication, and monitor visits, payments, and audit trails.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[#590907] text-white"
                    : "bg-[#FAF7F2] text-[#2B1D1B] hover:bg-[#E8D2B5]/50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={loadAll} />}
      {actionMessage && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <span>{actionMessage}</span>
          <button
            type="button"
            onClick={() => setActionMessage("")}
            className="text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Overview Tab */}
      {activeTab === "overview" && stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Tenants", value: stats.totalTenants },
            { label: "Owners", value: stats.totalOwners },
            { label: "Pending KYCs", value: stats.pendingKycs },
            { label: "Pending Properties", value: stats.pendingProperties },
            { label: "Published Stays", value: stats.publishedProperties },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-[#E8D2B5] bg-white p-5 shadow-xs"
            >
              <p className="text-xs font-semibold text-[#6B5B58]">
                {card.label}
              </p>
              <p className="mt-2 text-2xl font-extrabold text-[#590907]">
                {card.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Owner KYC Tab */}
      {activeTab === "kyc" && (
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
                    onClick={() => setSelectedKyc(k)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E8D2B5] px-3 py-1.5 text-xs font-semibold text-[#590907] hover:bg-[#FAF7F2]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    View Full Details
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openActionModal({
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
                      openActionModal({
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
                      openActionModal({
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
      )}

      {/* Properties Tab */}
      {activeTab === "properties" && (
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
                      onClick={() => handleViewPropertyDetails(p._id)}
                      disabled={loadingPropertyDetails}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E8D2B5] px-3 py-1.5 text-xs font-semibold text-[#590907] hover:bg-[#FAF7F2]"
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      {loadingPropertyDetails ? "Loading..." : "View Full Details"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleViewPropertyDocs(p._id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E8D2B5] px-3 py-1.5 text-xs font-semibold text-[#590907]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      View Docs
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openActionModal({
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
                        openActionModal({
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
                        openActionModal({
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
      )}

      {/* Visits Tab */}
      {activeTab === "visits" && (
        <div className="overflow-x-auto rounded-2xl border border-[#E8D2B5] bg-white">
          {visits.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No visit requests recorded yet" />
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E8D2B5] bg-[#FAF7F2] text-[#590907]">
                <tr>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Tenant</th>
                  <th className="px-4 py-3">Preferred Slot</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D2B5]/50">
                {visits.map((v) => (
                  <tr key={v._id}>
                    <td className="px-4 py-3 font-medium">
                      {v.propertyId?.name || "-"}
                    </td>
                    <td className="px-4 py-3">
                      {v.tenantId?.fullName} ({v.tenantId?.email})
                    </td>
                    <td className="px-4 py-3">
                      {new Date(v.preferredDate).toLocaleDateString("en-IN")}{" "}
                      &bull; {v.preferredTimeWindow}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#590907]">
                      {v.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Payments Tab */}
      {activeTab === "payments" && (
        <div className="overflow-x-auto rounded-2xl border border-[#E8D2B5] bg-white">
          {payments.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No Cashfree payment records yet" />
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E8D2B5] bg-[#FAF7F2] text-[#590907]">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Purpose</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D2B5]/50">
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3 font-mono">{p.cashfreeOrderId}</td>
                    <td className="px-4 py-3">
                      {p.userId?.fullName} ({p.userId?.email})
                    </td>
                    <td className="px-4 py-3">{p.propertyId?.name || "-"}</td>
                    <td className="px-4 py-3">{p.purpose}</td>
                    <td className="px-4 py-3 font-semibold">₹{p.amount}</td>
                    <td className="px-4 py-3">
                      <span>{p.status}</span>
                      {p.failureReason && (
                        <p className="text-[11px] text-red-600">
                          {p.failureReason}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === "users" && (
        <div className="overflow-x-auto rounded-2xl border border-[#E8D2B5] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E8D2B5] bg-[#FAF7F2] text-[#590907]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8D2B5]/50">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-medium">{u.fullName}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3">
                    {u.isSuspended ? "Suspended" : "Active"}
                  </td>
                  <td className="px-4 py-3">
                    {u.role !== "admin" && (
                      <button
                        type="button"
                        onClick={() =>
                          openActionModal({
                            kind: "suspend",
                            user: u,
                            title: u.isSuspended
                              ? `Unsuspend ${u.email}`
                              : `Suspend ${u.email}`,
                            defaultText: u.isSuspended ? "" : "Policy violation",
                          })
                        }
                        className="rounded-lg border border-[#E8D2B5] px-2.5 py-1 font-semibold text-[#590907] hover:bg-[#FAF7F2]"
                      >
                        {u.isSuspended ? "Unsuspend" : "Suspend"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Audit Logs Tab */}
      {activeTab === "logs" && (
        <div className="space-y-2">
          {logs.length === 0 ? (
            <EmptyState title="No audit logs recorded yet" />
          ) : (
            logs.map((log) => (
              <div
                key={log._id}
                className="flex flex-col justify-between gap-1 rounded-xl border border-[#E8D2B5] bg-white px-4 py-3 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <span className="font-bold text-[#590907]">{log.action}</span>
                  <span className="mx-2 text-[#6B5B58]">&bull;</span>
                  <span className="text-[#2B1D1B]">{log.summary}</span>
                </div>
                <span className="text-[11px] text-[#6B5B58]">
                  {new Date(log.createdAt).toLocaleString("en-IN")}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      <NotificationCenter />

      {/* Owner KYC Full Details Modal */}
      {selectedKyc && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#590907]">
                  Owner KYC Details — {selectedKyc.legalName}
                </h3>
                <p className="text-xs text-[#6B5B58]">
                  Status: <span className="font-semibold text-[#590907]">{selectedKyc.status}</span> &bull; Submitted:{" "}
                  {selectedKyc.createdAt ? new Date(selectedKyc.createdAt).toLocaleString("en-IN") : "-"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedKyc(null)}
                className="rounded-lg p-1 text-[#6B5B58] hover:bg-[#FAF7F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-4 text-xs sm:grid-cols-2">
              <div>
                <p className="font-semibold text-[#590907]">Account &amp; Contact</p>
                <p>Account Name: {selectedKyc.ownerId?.fullName || "-"}</p>
                <p>Email: {selectedKyc.ownerId?.email || "-"}</p>
                <p>Contact Phone: {selectedKyc.contactPhone || "-"}</p>
              </div>
              <div>
                <p className="font-semibold text-[#590907]">Address</p>
                <p>{selectedKyc.address?.line1}</p>
                <p>
                  {selectedKyc.address?.city}, {selectedKyc.address?.state} - {selectedKyc.address?.pinCode}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#590907]">Identity Numbers</p>
                <p>PAN (Masked): <code>{selectedKyc.panMasked || "-"}</code></p>
                <p>Aadhaar Last 4: <code>XXXX-XXXX-{selectedKyc.aadhaarLast4 || "-"}</code></p>
              </div>
              <div>
                <p className="font-semibold text-[#590907]">Bank Details</p>
                <p>Holder: {selectedKyc.bankDetails?.accountHolderName || "-"}</p>
                <p>Account: <code>{selectedKyc.bankDetails?.accountNumberMasked || "-"}</code></p>
                <p>IFSC: <code>{selectedKyc.bankDetails?.ifscCode || "-"}</code></p>
              </div>
            </div>

            {selectedKyc.reviewRemarks && (
              <div className="rounded-xl border border-[#E8D2B5] bg-amber-50 p-3 text-xs text-[#2B1D1B]">
                <span className="font-semibold text-[#590907]">Review Remarks:</span> {selectedKyc.reviewRemarks}
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#590907]">Submitted KYC Documents &amp; Photos</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { key: "profilePhoto", label: "Profile Photo", data: selectedKyc.profilePhoto },
                  { key: "aadhaarPhoto", label: "Aadhaar Card Photo", data: selectedKyc.aadhaarPhoto },
                  { key: "panPhoto", label: "PAN Card Photo", data: selectedKyc.panPhoto },
                ].map((item) => {
                  const fileUrl = `${api.defaults.baseURL}/admin/kyc/${selectedKyc._id}/file/${item.key}`;
                  return (
                    <div key={item.key} className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-3 text-xs space-y-2">
                      <p className="font-semibold text-[#2B1D1B]">{item.label}</p>
                      {item.data?.publicId ? (
                        <>
                          <a href={fileUrl} target="_blank" rel="noreferrer" className="block">
                            <img
                              src={fileUrl}
                              alt={item.label}
                              className="h-28 w-full rounded-lg border border-[#E8D2B5] bg-white object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          </a>
                          <a
                            href={fileUrl}
                            target="_blank"
                            rel="noreferrer"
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
              <button
                type="button"
                onClick={() => {
                  const target = selectedKyc;
                  setSelectedKyc(null);
                  openActionModal({
                    kind: "kyc",
                    id: target._id,
                    decision: "Verified",
                    title: `Verify KYC for ${target.legalName}`,
                  });
                }}
                className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Approve KYC
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedKyc;
                  setSelectedKyc(null);
                  openActionModal({
                    kind: "kyc",
                    id: target._id,
                    decision: "Correction Required",
                    title: `Request KYC Correction — ${target.legalName}`,
                  });
                }}
                className="rounded-lg bg-[#E8D2B5] px-3.5 py-2 text-xs font-semibold text-[#590907]"
              >
                Request Correction
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedKyc;
                  setSelectedKyc(null);
                  openActionModal({
                    kind: "kyc",
                    id: target._id,
                    decision: "Rejected",
                    title: `Reject KYC — ${target.legalName}`,
                  });
                }}
                className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Reject KYC
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Property Full Details Modal */}
      {selectedPropertyDetails && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-xl space-y-5">
            {(() => {
              const { property: p, rooms = [], documents = [], termsAcceptance } = selectedPropertyDetails;
              const coords = p.location?.coordinates || [];
              const lng = coords[0];
              const lat = coords[1];
              return (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-[#590907]">
                        {p.name} ({p.category} &bull; {p.occupancyCategory})
                      </h3>
                      <p className="text-xs text-[#6B5B58]">
                        Status: <span className="font-semibold text-[#590907]">{p.verificationStatus} / {p.listingStatus}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedPropertyDetails(null)}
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
                      <p className="font-semibold text-[#590907]">Address &amp; Exact Coordinates</p>
                      <p>{p.address?.line1}{p.address?.line2 ? `, ${p.address.line2}` : ""}</p>
                      {p.address?.landmark && <p>Landmark: {p.address.landmark}</p>}
                      <p>{p.address?.locality}, {p.address?.city}, {p.address?.state} - {p.address?.pinCode}</p>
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
                      <p className="mt-1 text-[#5C4D4B]">{p.amenities?.length ? p.amenities.join(", ") : "None listed"}</p>
                    </div>
                    <div className="rounded-xl border border-[#E8D2B5] p-3">
                      <p className="font-semibold text-[#590907]">Food &amp; Rules</p>
                      <p className="mt-1 text-[#5C4D4B]">
                        Food: {p.food?.available ? `${p.food.planType || "Available"} (₹${p.food.monthlyCharge || 0}/mo)` : "Not included"}
                      </p>
                      {p.rules?.gateTiming && <p>Gate Timing: {p.rules.gateTiming}</p>}
                      {p.rules?.visitorPolicy && <p>Visitors: {p.rules.visitorPolicy}</p>}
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
                      <p className="text-xs font-bold text-[#590907]">Property Photos ({p.photos.length})</p>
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
                    <p className="text-xs font-bold text-[#590907]">Rooms &amp; Bed Inventory ({rooms.length})</p>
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
                                <td className="px-3 py-2">{r.availableBeds} / {r.totalBeds}</td>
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
                    <p className="text-xs font-bold text-[#590907]">Ownership Documents ({documents.length})</p>
                    {documents.length === 0 ? (
                      <p className="text-xs text-[#6B5B58]">No ownership documents uploaded.</p>
                    ) : (
                      <ul className="space-y-1 rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-3 text-xs">
                        {documents.map((doc) => (
                          <li key={doc._id} className="flex items-center justify-between gap-2">
                            <span>{doc.documentType}: {doc.fileName}</span>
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
                        setSelectedPropertyDetails(null);
                        openActionModal({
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
                        setSelectedPropertyDetails(null);
                        openActionModal({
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
                        setSelectedPropertyDetails(null);
                        openActionModal({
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
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Admin Action Modal */}
      {actionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleConfirmAction}
            className="w-full max-w-md rounded-2xl border border-[#E8D2B5] bg-white p-6 shadow-lg space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#590907]">
                {actionModal.title}
              </h3>
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="rounded-lg p-1 text-[#6B5B58] hover:bg-[#FAF7F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2B1D1B]">
                {actionModal.kind === "suspend"
                  ? "Reason / Note"
                  : "Admin Remarks (optional)"}
              </label>
              <textarea
                rows={3}
                value={modalText}
                onChange={(e) => setModalText(e.target.value)}
                placeholder="Enter remarks..."
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="rounded-xl border border-[#E8D2B5] px-4 py-2 text-xs font-semibold text-[#6B5B58]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingAction}
                className="rounded-xl bg-[#590907] px-4 py-2 text-xs font-semibold text-white hover:bg-[#420605] disabled:opacity-60"
              >
                {submittingAction ? "Saving..." : "Confirm"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

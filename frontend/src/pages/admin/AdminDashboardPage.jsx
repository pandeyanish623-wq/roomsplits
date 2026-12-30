import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  Calendar,
  ClipboardList,
  CreditCard,
  ShieldCheck,
  Users,
} from "lucide-react";
import api from "../../services/api";
import { getFriendlyErrorMessage } from "../../utils/security";
import NotificationCenter from "../../components/common/NotificationCenter";
import {
  ErrorState,
  LoadingState,
} from "../../components/common/StateFeedback";
import AdminOverviewStats from "../../components/admin/AdminOverviewStats";
import AdminKycTab from "../../components/admin/AdminKycTab";
import AdminPropertiesTab from "../../components/admin/AdminPropertiesTab";
import AdminVisitsTab from "../../components/admin/AdminVisitsTab";
import AdminPaymentsTab from "../../components/admin/AdminPaymentsTab";
import AdminUsersTab from "../../components/admin/AdminUsersTab";
import AdminAuditLogsTab from "../../components/admin/AdminAuditLogsTab";
import AdminKycDetailsModal from "../../components/admin/AdminKycDetailsModal";
import AdminPropertyDetailsModal from "../../components/admin/AdminPropertyDetailsModal";
import AdminActionModal from "../../components/admin/AdminActionModal";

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
        getFriendlyErrorMessage(err, "Failed to load admin governance data.")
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
          `${actionModal.user.email} ${
            nextState ? "suspended" : "unsuspended"
          }.`
        );
      }
      setActionModal(null);
      loadAll();
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Failed to complete action."));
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
      setError(getFriendlyErrorMessage(err, "Unable to load documents."));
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
        getFriendlyErrorMessage(err, "Unable to load full property details.")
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

      {activeTab === "overview" && <AdminOverviewStats stats={stats} />}

      {activeTab === "kyc" && (
        <AdminKycTab
          kycs={kycs}
          onSelectKyc={setSelectedKyc}
          onOpenActionModal={openActionModal}
        />
      )}

      {activeTab === "properties" && (
        <AdminPropertiesTab
          properties={properties}
          docsByProp={docsByProp}
          loadingPropertyDetails={loadingPropertyDetails}
          onViewPropertyDetails={handleViewPropertyDetails}
          onViewPropertyDocs={handleViewPropertyDocs}
          onOpenActionModal={openActionModal}
        />
      )}

      {activeTab === "visits" && <AdminVisitsTab visits={visits} />}

      {activeTab === "payments" && <AdminPaymentsTab payments={payments} />}

      {activeTab === "users" && (
        <AdminUsersTab users={users} onOpenActionModal={openActionModal} />
      )}

      {activeTab === "logs" && <AdminAuditLogsTab logs={logs} />}

      <NotificationCenter />

      <AdminKycDetailsModal
        selectedKyc={selectedKyc}
        onClose={() => setSelectedKyc(null)}
        onOpenActionModal={openActionModal}
      />

      <AdminPropertyDetailsModal
        selectedPropertyDetails={selectedPropertyDetails}
        onClose={() => setSelectedPropertyDetails(null)}
        onOpenActionModal={openActionModal}
      />

      <AdminActionModal
        actionModal={actionModal}
        modalText={modalText}
        onModalTextChange={setModalText}
        submittingAction={submittingAction}
        onClose={() => setActionModal(null)}
        onSubmit={handleConfirmAction}
      />
    </div>
  );
}

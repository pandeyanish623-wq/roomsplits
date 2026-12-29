import { EmptyState } from "../common/StateFeedback";

export default function AdminAuditLogsTab({ logs }) {
  return (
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
  );
}

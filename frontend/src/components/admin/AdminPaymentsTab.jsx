import { EmptyState } from "../common/StateFeedback";

export default function AdminPaymentsTab({ payments }) {
  return (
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
                <td className="px-4 py-3 font-semibold tabular-nums">₹{p.amount}</td>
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
  );
}

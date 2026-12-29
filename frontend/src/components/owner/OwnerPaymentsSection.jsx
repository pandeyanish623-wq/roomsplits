import { CreditCard } from "lucide-react";
import { EmptyState } from "../common/StateFeedback";

export default function OwnerPaymentsSection({ payments }) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#590907]">
        <CreditCard className="h-5 w-5" />
        Payment Records
      </h2>
      {payments.length === 0 ? (
        <EmptyState title="No payment records for your properties yet" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E8D2B5] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E8D2B5] bg-[#FAF7F2] text-[#590907]">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Tenant</th>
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
                  <td className="px-4 py-3">{p.userId?.fullName || "-"}</td>
                  <td className="px-4 py-3">{p.propertyId?.name || "-"}</td>
                  <td className="px-4 py-3">{p.purpose}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">₹{p.amount}</td>
                  <td className="px-4 py-3">{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

import { EmptyState } from "../common/StateFeedback";

export default function AdminVisitsTab({ visits }) {
  return (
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
                  {new Date(v.preferredDate).toLocaleDateString("en-IN")} &bull;{" "}
                  {v.preferredTimeWindow}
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
  );
}

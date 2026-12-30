import Button from "../ui/Button";

export default function AdminUsersTab({ users, onOpenActionModal }) {
  return (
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
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      onOpenActionModal({
                        kind: "suspend",
                        user: u,
                        title: u.isSuspended
                          ? `Unsuspend ${u.email}`
                          : `Suspend ${u.email}`,
                        defaultText: u.isSuspended ? "" : "Policy violation",
                      })
                    }
                    className="min-h-[44px] sm:min-h-0 border-[#E8D2B5] text-[#590907]"
                  >
                    {u.isSuspended ? "Unsuspend" : "Suspend"}
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

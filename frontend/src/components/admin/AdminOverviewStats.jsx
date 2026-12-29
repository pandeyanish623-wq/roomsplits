export default function AdminOverviewStats({ stats }) {
  if (!stats) return null;

  const cards = [
    { label: "Tenants", value: stats.totalTenants },
    { label: "Owners", value: stats.totalOwners },
    { label: "Pending KYCs", value: stats.pendingKycs },
    { label: "Pending Properties", value: stats.pendingProperties },
    { label: "Published Stays", value: stats.publishedProperties },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-[#E8D2B5] bg-white p-5 shadow-xs"
        >
          <p className="text-xs font-semibold text-[#6B5B58]">{card.label}</p>
          <p className="mt-2 text-2xl font-extrabold text-[#590907] tabular-nums">
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}

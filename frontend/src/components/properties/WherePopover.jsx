import {
  Briefcase,
  Building2,
  GraduationCap,
  Landmark,
  MapPin,
  Navigation,
} from "lucide-react";

export const SEED_LOCATIONS = [
  {
    query: "Ranchi",
    title: "Ranchi, Jharkhand",
    subtitle: "Lalpur, Kanke Road & Morabadi student PGs",
    icon: GraduationCap,
    tint: "bg-[#E8D2B5]/65 text-[#590907]",
  },
  {
    query: "Bengaluru",
    title: "Bengaluru, Karnataka",
    subtitle: "Koramangala, Indiranagar & HSR IT coliving stays",
    icon: Briefcase,
    tint: "bg-[#EAEBE6] text-[#2B1D1B]",
  },
  {
    query: "Pune",
    title: "Pune, Maharashtra",
    subtitle: "Kothrud, Hinjewadi & Viman Nagar hostels",
    icon: Building2,
    tint: "bg-[#F3E7D7] text-[#590907]",
  },
  {
    query: "New Delhi",
    title: "New Delhi, Delhi",
    subtitle: "North Campus, Laxmi Nagar & Saket study stays",
    icon: Landmark,
    tint: "bg-[#E8D2B5]/55 text-[#590907]",
  },
  {
    query: "Hyderabad",
    title: "Hyderabad, Telangana",
    subtitle: "Gachibowli, Madhapur & Kondapur executive PGs",
    icon: Briefcase,
    tint: "bg-[#EAEBE6] text-[#2B1D1B]",
  },
  {
    query: "Jaipur",
    title: "Jaipur, Rajasthan",
    subtitle: "Malviya Nagar & Vaishali Nagar verified PGs",
    icon: MapPin,
    tint: "bg-[#F3E7D7] text-[#590907]",
  },
  {
    query: "Noida",
    title: "Noida, Uttar Pradesh",
    subtitle: "Sector 62 campus & co-living hostels",
    icon: Building2,
    tint: "bg-[#E8D2B5]/65 text-[#590907]",
  },
];

export default function WherePopover({
  searchQuery,
  onSelectLocation,
  onUseMyLocation,
}) {
  const trimmed = searchQuery.trim();
  const normalized = trimmed.toLowerCase();

  const filteredLocations = normalized
    ? SEED_LOCATIONS.filter(
        (loc) =>
          loc.title.toLowerCase().includes(normalized) ||
          loc.subtitle.toLowerCase().includes(normalized) ||
          loc.query.toLowerCase().includes(normalized)
      )
    : SEED_LOCATIONS;

  return (
    <div className="w-full rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-4 shadow-2xl sm:w-[390px]">
      <p className="px-2 pb-2 text-xs font-bold tracking-wide text-[var(--rs-ink)]">
        Suggested locations
      </p>

      <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
        {/* Nearby Geolocation Row */}
        <button
          type="button"
          onClick={onUseMyLocation}
          className="flex min-h-[52px] w-full items-center gap-3.5 rounded-2xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--rs-warm-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--rs-cream-beige)]/70 text-[var(--rs-burgundy)]">
            <Navigation className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-[var(--rs-ink)]">
              Nearby
            </span>
            <span className="block truncate text-xs text-[var(--rs-muted)]">
              Use your current location
            </span>
          </span>
        </button>

        {/* Direct typed search row when filtering */}
        {trimmed && (
          <button
            type="button"
            onClick={() => onSelectLocation(trimmed)}
            className="flex min-h-[52px] w-full items-center gap-3.5 rounded-2xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--rs-warm-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)]">
              <MapPin className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-[var(--rs-ink)]">
                Search for &ldquo;{trimmed}&rdquo;
              </span>
              <span className="block text-xs text-[var(--rs-muted)]">
                Match city, locality, or PIN code
              </span>
            </span>
          </button>
        )}

        {/* Seed DB City Suggestions */}
        {filteredLocations.map((loc) => {
          const Icon = loc.icon;
          return (
            <button
              key={loc.query}
              type="button"
              onClick={() => onSelectLocation(loc.query)}
              className="flex min-h-[52px] w-full items-center gap-3.5 rounded-2xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--rs-warm-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${loc.tint}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-[var(--rs-ink)]">
                  {loc.title}
                </span>
                <span className="block truncate text-xs text-[var(--rs-muted)]">
                  {loc.subtitle}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

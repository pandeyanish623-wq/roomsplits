import { Building2, Home, LayoutGrid } from "lucide-react";
import { AppleRevealText } from "../ui/AppleText";
import LocationControl from "./LocationControl";
import SearchPillBar from "./SearchPillBar";
import MobileSearchOverlay from "./MobileSearchOverlay";

const MOBILE_CATEGORY_CHIPS = [
  { id: "all", label: "All", value: "", icon: LayoutGrid },
  { id: "pg", label: "PG / Rooms", value: "PG", icon: Home },
  { id: "hostel", label: "Hostels", value: "Hostel", icon: Building2 },
];

export default function PropertyHero({
  filters,
  onFiltersChange,
  onCategoryChange,
  whenState,
  onWhenStateChange,
  bedsNeeded,
  onBedsNeededChange,
  onClearWho,
  onResetAll,
  onSearchSubmit,
  loading,
  coords,
  locationLabel,
  geoStatus,
  showFilters,
  onUseMyLocation,
  onClearLocation,
  onToggleFilters,
  mobileSearchOpen,
  onCloseMobileSearch,
  mobileTriggerRef,
}) {
  return (
    <section className="relative z-20 space-y-3 border-b border-[var(--rs-cream-beige)]/70 pb-5 md:space-y-4 md:pb-6">
      {/* Desktop Pill Search (md and above — untouched) */}
      <div className="mx-auto hidden w-full max-w-[820px] md:block">
        <SearchPillBar
          filters={filters}
          onFiltersChange={onFiltersChange}
          whenState={whenState}
          onWhenStateChange={onWhenStateChange}
          bedsNeeded={bedsNeeded}
          onBedsNeededChange={onBedsNeededChange}
          onClearWho={onClearWho}
          onUseMyLocation={onUseMyLocation}
          onSubmit={onSearchSubmit}
          loading={loading}
        />
      </div>

      {/* Mobile Category Filter Chips (< md, scroll naturally under sticky pill) */}
      <div className="md:hidden">
        <div
          role="group"
          aria-label="Property categories"
          className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar py-0.5"
        >
          {MOBILE_CATEGORY_CHIPS.map((chip) => {
            const Icon = chip.icon;
            const active = (filters.category || "") === chip.value;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => onCategoryChange(chip.value)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${
                  active
                    ? "border-[var(--rs-burgundy)] bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)] shadow-xs"
                    : "border-[var(--rs-cream-beige)] bg-white text-[var(--rs-ink)] hover:bg-[var(--rs-warm-bg)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AppleRevealText as="div" className="text-center">
        <h1 className="font-[family-name:var(--font-hand)] text-[26px] font-semibold tracking-normal text-[var(--rs-burgundy)] sm:text-[32px] md:text-[36px]">
          Find a place to call home.
        </h1>
      </AppleRevealText>

      <LocationControl
        coords={coords}
        locationLabel={locationLabel}
        geoStatus={geoStatus}
        showFilters={showFilters}
        onUseMyLocation={onUseMyLocation}
        onClearLocation={onClearLocation}
        onToggleFilters={onToggleFilters}
        centered
      />

      <MobileSearchOverlay
        isOpen={mobileSearchOpen}
        onClose={onCloseMobileSearch}
        triggerRef={mobileTriggerRef}
        filters={filters}
        onFiltersChange={onFiltersChange}
        onCategoryChange={onCategoryChange}
        whenState={whenState}
        onWhenStateChange={onWhenStateChange}
        bedsNeeded={bedsNeeded}
        onBedsNeededChange={onBedsNeededChange}
        onClearWho={onClearWho}
        onUseMyLocation={onUseMyLocation}
        onResetAll={onResetAll}
        onSearchSubmit={onSearchSubmit}
      />
    </section>
  );
}

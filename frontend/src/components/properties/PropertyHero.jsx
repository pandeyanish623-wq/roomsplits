import { AppleRevealText } from "../ui/AppleText";
import LocationControl from "./LocationControl";
import SearchPillBar from "./SearchPillBar";

export default function PropertyHero({
  filters,
  onFiltersChange,
  whenState,
  onWhenStateChange,
  bedsNeeded,
  onBedsNeededChange,
  onClearWho,
  onSearchSubmit,
  loading,
  coords,
  locationLabel,
  geoStatus,
  showFilters,
  onUseMyLocation,
  onClearLocation,
  onToggleFilters,
}) {
  return (
    <section className="relative z-20 space-y-4 border-b border-[var(--rs-cream-beige)]/70 pb-6">
      <div className="mx-auto w-full max-w-[820px]">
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

      <AppleRevealText as="div" className="text-center">
        <h1 className="font-[family-name:var(--font-hand)] text-[30px] font-semibold tracking-normal text-[var(--rs-burgundy)] sm:text-[36px]">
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
    </section>
  );
}

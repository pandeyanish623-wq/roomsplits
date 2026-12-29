import { Compass, SlidersHorizontal, X } from "lucide-react";
import Button from "../ui/Button";

export default function LocationControl({
  coords,
  locationLabel,
  geoStatus,
  showFilters,
  onUseMyLocation,
  onClearLocation,
  onToggleFilters,
  centered = false,
}) {
  return (
    <div className={`space-y-2 ${centered ? "text-center" : ""}`}>
      <div
        className={`flex flex-wrap items-center gap-2.5 ${
          centered ? "justify-center" : ""
        }`}
      >
        {coords ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            pill
            onClick={onClearLocation}
            className="min-h-[44px] sm:min-h-0 max-w-full border-transparent bg-[#E8D2B5] text-[#590907] hover:bg-[#DEC29E]"
          >
            <Compass className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              Near: {locationLabel || `${coords.lat}, ${coords.lng}`}
            </span>
            <X className="h-3.5 w-3.5 shrink-0" />
          </Button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            pill
            onClick={onUseMyLocation}
            title="Used temporarily to find nearby properties; never stored."
            className="min-h-[44px] sm:min-h-0 border-[#E8D2B5] text-[#590907] hover:bg-[#E8D2B5]/40"
          >
            <Compass className="h-3.5 w-3.5" />
            Use my location
          </Button>
        )}

        <Button
          type="button"
          variant="secondary"
          size="sm"
          pill
          onClick={onToggleFilters}
          className="min-h-[44px] sm:min-h-0 border-[#E8D2B5] text-[#2B1D1B] hover:bg-[#E8D2B5]/40"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#590907]" />
          {showFilters ? "Hide Filters" : "More Filters"}
        </Button>
      </div>

      {geoStatus && <p className="text-xs text-[#6B5B58]">{geoStatus}</p>}
    </div>
  );
}

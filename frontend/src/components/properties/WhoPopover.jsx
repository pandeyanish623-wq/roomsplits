import { Minus, Plus, UtensilsCrossed } from "lucide-react";

const ROOM_SHARING_OPTIONS = [
  { label: "Any", value: "" },
  { label: "Single", value: "Single" },
  { label: "Double", value: "Double" },
  { label: "Triple", value: "Triple" },
];

const OCCUPANCY_OPTIONS = [
  { label: "Any", value: "" },
  { label: "Boys", value: "Boys" },
  { label: "Girls", value: "Girls" },
  { label: "Co-ed", value: "Co-ed" },
];

export default function WhoPopover({
  bedsNeeded,
  onBedsNeededChange,
  filters,
  onFiltersChange,
  onClear,
  summaryLabel,
  embedded = false,
}) {
  const hasSelection =
    bedsNeeded > 0 ||
    Boolean(filters.roomType) ||
    Boolean(filters.occupancyCategory) ||
    Boolean(filters.foodAvailable);

  return (
    <div
      className={
        embedded
          ? "w-full"
          : "w-full rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-5 shadow-2xl sm:w-[370px]"
      }
    >
      <div className="divide-y divide-[var(--rs-cream-beige)]/60">
        {/* Row 1: Beds needed stepper */}
        <div className="flex items-center justify-between gap-4 pb-4">
          <div>
            <p className="text-sm font-semibold text-[var(--rs-ink)]">
              Beds needed
            </p>
            <p className="text-xs text-[var(--rs-muted)]">
              Students or working professionals
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={bedsNeeded <= 0}
              onClick={() => onBedsNeededChange(Math.max(0, bedsNeeded - 1))}
              aria-label="Decrease beds needed"
              className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--rs-cream-beige)] bg-white text-[var(--rs-ink)] transition-colors hover:border-[var(--rs-burgundy)] disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-5 text-center text-sm font-bold text-[var(--rs-ink)] tabular-nums">
              {bedsNeeded}
            </span>
            <button
              type="button"
              disabled={bedsNeeded >= 4}
              onClick={() => onBedsNeededChange(Math.min(4, bedsNeeded + 1))}
              aria-label="Increase beds needed"
              className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--rs-cream-beige)] bg-white text-[var(--rs-ink)] transition-colors hover:border-[var(--rs-burgundy)] disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Row 2: Room sharing */}
        <div className="space-y-2.5 py-4">
          <div>
            <p className="text-sm font-semibold text-[var(--rs-ink)]">
              Room sharing
            </p>
            <p className="text-xs text-[var(--rs-muted)]">
              Single, double, or triple room
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ROOM_SHARING_OPTIONS.map((opt) => {
              const selected = (filters.roomType || "") === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onFiltersChange({ ...filters, roomType: opt.value })
                  }
                  className={`min-h-[40px] sm:min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${
                    selected
                      ? "border-[var(--rs-burgundy)] bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)]"
                      : "border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] text-[var(--rs-ink)] hover:bg-[var(--rs-cream-beige)]/45"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 3: Occupancy */}
        <div className="space-y-2.5 py-4">
          <div>
            <p className="text-sm font-semibold text-[var(--rs-ink)]">
              Occupancy
            </p>
            <p className="text-xs text-[var(--rs-muted)]">
              Boys, girls, or co-ed stay
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {OCCUPANCY_OPTIONS.map((opt) => {
              const selected = (filters.occupancyCategory || "") === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      occupancyCategory: opt.value,
                    })
                  }
                  className={`min-h-[40px] sm:min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${
                    selected
                      ? "border-[var(--rs-burgundy)] bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)]"
                      : "border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] text-[var(--rs-ink)] hover:bg-[var(--rs-cream-beige)]/45"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 4: Meals included toggle */}
        <div className="flex items-center justify-between gap-4 pt-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--rs-cream-beige)]/60 text-[var(--rs-burgundy)]">
              <UtensilsCrossed className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--rs-ink)]">
                Meals included
              </p>
              <p className="text-xs text-[var(--rs-muted)]">
                Daily food or tiffin available
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={Boolean(filters.foodAvailable)}
            aria-label="Toggle meals included"
            onClick={() =>
              onFiltersChange({
                ...filters,
                foodAvailable: !filters.foodAvailable,
              })
            }
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${
              filters.foodAvailable
                ? "border-[var(--rs-burgundy)] bg-[var(--rs-burgundy)]"
                : "border-[var(--rs-cream-beige)] bg-[var(--rs-cream-beige)]/50"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                filters.foodAvailable ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Footer summary & clear */}
      {hasSelection && (
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--rs-cream-beige)]/60 pt-3">
          <span className="truncate text-xs font-medium text-[var(--rs-muted)]">
            {summaryLabel}
          </span>
          <button
            type="button"
            onClick={onClear}
            className="min-h-[36px] shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--rs-burgundy)] underline underline-offset-2 hover:bg-[var(--rs-warm-bg)] cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}

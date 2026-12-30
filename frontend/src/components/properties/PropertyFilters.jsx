import { useState } from "react";
import Button from "../ui/Button";

export default function PropertyFilters({
  filters,
  onFiltersChange,
  onReset,
  onApply,
}) {
  const [filterError, setFilterError] = useState("");

  const handleApplyClick = () => {
    const min = filters.minBudget === "" ? null : Number(filters.minBudget);
    const max = filters.maxBudget === "" ? null : Number(filters.maxBudget);

    if (
      (min !== null && (Number.isNaN(min) || min < 0)) ||
      (max !== null && (Number.isNaN(max) || max < 0))
    ) {
      setFilterError("Budget values must be 0 or higher.");
      return;
    }
    if (min !== null && max !== null && min > max) {
      setFilterError("Min budget cannot be higher than max budget.");
      return;
    }

    setFilterError("");
    onApply();
  };

  return (
    <section className="rounded-2xl border border-[#E8D2B5] bg-white p-5 shadow-xs">
      {filterError && (
        <div
          id="filter-error"
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {filterError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-occupancy" className="block text-xs font-semibold text-[#2B1D1B]">
            Occupancy
          </label>
          <select
            id="filter-occupancy"
            value={filters.occupancyCategory}
            onChange={(e) =>
              onFiltersChange({ ...filters, occupancyCategory: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          >
            <option value="">Any</option>
            <option value="Boys">Boys</option>
            <option value="Girls">Girls</option>
            <option value="Co-ed">Co-ed</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-min-budget" className="block text-xs font-semibold text-[#2B1D1B]">
            Min Budget (₹/month)
          </label>
          <input
            id="filter-min-budget"
            type="number"
            min={0}
            aria-invalid={Boolean(filterError) || undefined}
            aria-describedby={filterError ? "filter-error" : undefined}
            value={filters.minBudget}
            onChange={(e) => {
              setFilterError("");
              onFiltersChange({ ...filters, minBudget: e.target.value });
            }}
            placeholder="3000"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>

        <div>
          <label htmlFor="filter-max-budget" className="block text-xs font-semibold text-[#2B1D1B]">
            Max Budget (₹/month)
          </label>
          <input
            id="filter-max-budget"
            type="number"
            min={0}
            aria-invalid={Boolean(filterError) || undefined}
            aria-describedby={filterError ? "filter-error" : undefined}
            value={filters.maxBudget}
            onChange={(e) => {
              setFilterError("");
              onFiltersChange({ ...filters, maxBudget: e.target.value });
            }}
            placeholder="15000"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>

        <div>
          <label htmlFor="filter-room-type" className="block text-xs font-semibold text-[#2B1D1B]">
            Room Sharing
          </label>
          <input
            id="filter-room-type"
            type="text"
            maxLength={60}
            value={filters.roomType}
            onChange={(e) =>
              onFiltersChange({ ...filters, roomType: e.target.value })
            }
            placeholder="e.g. Single, Double Sharing"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="filter-amenities" className="block text-xs font-semibold text-[#2B1D1B]">
            Amenities (comma separated)
          </label>
          <input
            id="filter-amenities"
            type="text"
            maxLength={160}
            value={filters.amenities}
            onChange={(e) =>
              onFiltersChange({ ...filters, amenities: e.target.value })
            }
            placeholder="Wi-Fi, CCTV, Power Backup"
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-4 sm:col-span-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B1D1B]">
            <input
              type="checkbox"
              checked={filters.foodAvailable}
              onChange={(e) =>
                onFiltersChange({ ...filters, foodAvailable: e.target.checked })
              }
              className="h-4 w-4 accent-[#590907]"
            />
            Food / Meals Included
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B1D1B]">
            <input
              type="checkbox"
              checked={filters.availableOnly}
              onChange={(e) =>
                onFiltersChange({ ...filters, availableOnly: e.target.checked })
              }
              className="h-4 w-4 accent-[#590907]"
            />
            Available Beds Only
          </label>
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-3 border-t border-[#E8D2B5]/50 pt-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setFilterError("");
            onReset();
          }}
          className="min-h-[44px] sm:min-h-0 text-[#6B5B58]"
        >
          Reset All
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={handleApplyClick}
          className="min-h-[44px] sm:min-h-0"
        >
          Apply Filters
        </Button>
      </div>
    </section>
  );
}

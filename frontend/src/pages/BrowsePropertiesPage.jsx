import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Compass,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import api from "../services/api";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/common/StateFeedback";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80";

const INITIAL_FILTERS = {
  search: "",
  category: "",
  occupancyCategory: "",
  minBudget: "",
  maxBudget: "",
  roomType: "",
  foodAvailable: false,
  availableOnly: false,
  amenities: "",
};

export default function BrowsePropertiesPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [coords, setCoords] = useState(null);
  const [locationLabel, setLocationLabel] = useState("");
  const [geoStatus, setGeoStatus] = useState("");
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProperties = useCallback(
    async (page = 1, activeCoords = coords, activeFilters = filters) => {
      setLoading(true);
      setError("");
      try {
        const params = { page, limit: 12 };
        if (activeFilters.search.trim()) params.search = activeFilters.search.trim();
        if (activeFilters.category) params.category = activeFilters.category;
        if (activeFilters.occupancyCategory)
          params.occupancyCategory = activeFilters.occupancyCategory;
        if (activeFilters.minBudget) params.minBudget = activeFilters.minBudget;
        if (activeFilters.maxBudget) params.maxBudget = activeFilters.maxBudget;
        if (activeFilters.roomType.trim())
          params.roomType = activeFilters.roomType.trim();
        if (activeFilters.amenities.trim())
          params.amenities = activeFilters.amenities.trim();
        if (activeFilters.foodAvailable) params.foodAvailable = "true";
        if (activeFilters.availableOnly) params.availableOnly = "true";
        if (activeCoords) {
          params.lat = activeCoords.lat;
          params.lng = activeCoords.lng;
          params.radiusKm = 20;
        }

        const res = await api.get("/properties", { params });
        setProperties(res.data?.data?.properties || []);
        setPagination(
          res.data?.data?.pagination || { page: 1, total: 0, totalPages: 1 }
        );
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load properties right now."
        );
      } finally {
        setLoading(false);
      }
    },
    [coords, filters]
  );

  useEffect(() => {
    fetchProperties(1, null, INITIAL_FILTERS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProperties(1, coords, filters);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Geolocation is not supported by your browser. Please search manually.");
      return;
    }
    setGeoStatus("Requesting location permission...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextCoords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setCoords(nextCoords);
        const fallbackLabel = `${nextCoords.lat}, ${nextCoords.lng}`;
        setLocationLabel(fallbackLabel);
        setGeoStatus(
          `Fetched location: ${fallbackLabel} — showing verified stays within 20 km.`
        );
        fetchProperties(1, nextCoords, filters);

        try {
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${nextCoords.lat}&lon=${nextCoords.lng}`
          );
          if (geoRes.ok) {
            const geoData = await geoRes.json();
            const addr = geoData?.address || {};
            const parts = [
              addr.suburb || addr.neighbourhood || addr.road || addr.village || addr.town,
              addr.city || addr.state_district || addr.county,
              addr.state,
            ].filter(Boolean);
            const resolved = parts.length > 0 ? parts.join(", ") : geoData?.display_name;
            if (resolved) {
              setLocationLabel(resolved);
              setGeoStatus(
                `Fetched location: ${resolved} (${nextCoords.lat}, ${nextCoords.lng}) — showing verified stays within 20 km.`
              );
            }
          }
        } catch {
          // Keep coordinate label if reverse geocoding is unavailable
        }
      },
      () => {
        setGeoStatus(
          "Location permission denied or unavailable. You can search by city or locality."
        );
      },
      { timeout: 8000 }
    );
  };

  const clearLocation = () => {
    setCoords(null);
    setLocationLabel("");
    setGeoStatus("");
    fetchProperties(1, null, filters);
  };

  const resetAllFilters = () => {
    setFilters(INITIAL_FILTERS);
    setCoords(null);
    setLocationLabel("");
    setGeoStatus("");
    fetchProperties(1, null, INITIAL_FILTERS);
  };

  return (
    <div className="space-y-8">
      {/* Hero Section matching PC & Mobile UI inspiration */}
      <section className="grid items-center gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#590907] sm:text-5xl">
            Find a place
            <br />
            to call home.
          </h1>
          <p className="max-w-lg text-sm text-[#6B5B58] sm:text-base">
            Discover verified PGs and hostels that fit your lifestyle.
            Transparent rent, zero brokerage, and ₹9 visit requests.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col gap-3 rounded-2xl border border-[#E8D2B5] bg-white p-3 shadow-xs sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-2.5 px-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#590907]" />
              <div className="w-full">
                <label className="block text-[10px] font-semibold tracking-wider text-[#6B5B58] uppercase">
                  Location
                </label>
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters({ ...filters, search: e.target.value })
                  }
                  placeholder="Search city, locality, or PIN code"
                  className="w-full bg-transparent text-sm text-[#2B1D1B] placeholder:text-[#6B5B58]/70 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#E8D2B5]/60 pt-2.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3">
              <select
                value={filters.category}
                onChange={(e) =>
                  setFilters({ ...filters, category: e.target.value })
                }
                className="rounded-lg bg-[#E8D2B5]/45 px-3 py-2 text-xs font-medium text-[#2B1D1B] focus:outline-none"
              >
                <option value="">PG / Hostel</option>
                <option value="PG">PG</option>
                <option value="Hostel">Hostel</option>
              </select>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#590907] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#420605]"
              >
                <Search className="h-4 w-4" />
                <span>Search</span>
              </button>
            </div>
          </form>

          {/* Location & Filter Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {coords ? (
              <button
                type="button"
                onClick={clearLocation}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#E8D2B5] px-3 py-1.5 text-xs font-semibold text-[#590907]"
              >
                <Compass className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  Near: {locationLabel || `${coords.lat}, ${coords.lng}`}
                </span>
                <X className="h-3.5 w-3.5 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleUseMyLocation}
                title="Used temporarily to find nearby properties; never stored."
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D2B5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#590907] transition hover:bg-[#E8D2B5]/40"
              >
                <Compass className="h-3.5 w-3.5" />
                Use my location
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D2B5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2B1D1B] transition hover:bg-[#E8D2B5]/40"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#590907]" />
              {showFilters ? "Hide Filters" : "More Filters"}
            </button>
          </div>

          {geoStatus && (
            <p className="text-xs text-[#6B5B58]">{geoStatus}</p>
          )}
        </div>

        {/* Desktop Highlight Card in Bright Warm Cream */}
        <div className="hidden lg:col-span-5 lg:block">
          <div className="rounded-2xl border border-[#E8D2B5] bg-[#FDF6EC] p-4 shadow-xs">
            <img
              src={FALLBACK_IMAGE}
              alt="Hand-checked PG room"
              className="h-52 w-full rounded-xl object-cover"
            />
            <div className="mt-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#2B1D1B]">
                  Hand-checked stays
                </h3>
                <p className="text-xs text-[#5C4D4B]">
                  Transparent rent, zero brokerage
                </p>
              </div>
              <span className="rounded-full bg-[#E6F6EC] px-2.5 py-0.5 text-xs font-semibold text-[#1E6F43]">
                Verified
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Expandable Filters Panel */}
      {showFilters && (
        <section className="rounded-2xl border border-[#E8D2B5] bg-white p-5 shadow-xs">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-[#2B1D1B]">
                Occupancy
              </label>
              <select
                value={filters.occupancyCategory}
                onChange={(e) =>
                  setFilters({ ...filters, occupancyCategory: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs"
              >
                <option value="">Any</option>
                <option value="Boys">Boys</option>
                <option value="Girls">Girls</option>
                <option value="Co-ed">Co-ed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2B1D1B]">
                Min Budget (₹/month)
              </label>
              <input
                type="number"
                min={0}
                value={filters.minBudget}
                onChange={(e) =>
                  setFilters({ ...filters, minBudget: e.target.value })
                }
                placeholder="3000"
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2B1D1B]">
                Max Budget (₹/month)
              </label>
              <input
                type="number"
                min={0}
                value={filters.maxBudget}
                onChange={(e) =>
                  setFilters({ ...filters, maxBudget: e.target.value })
                }
                placeholder="15000"
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2B1D1B]">
                Room Sharing
              </label>
              <input
                type="text"
                value={filters.roomType}
                onChange={(e) =>
                  setFilters({ ...filters, roomType: e.target.value })
                }
                placeholder="e.g. Single, Double Sharing"
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#2B1D1B]">
                Amenities (comma separated)
              </label>
              <input
                type="text"
                value={filters.amenities}
                onChange={(e) =>
                  setFilters({ ...filters, amenities: e.target.value })
                }
                placeholder="Wi-Fi, CCTV, Power Backup"
                className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-4 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B1D1B]">
                <input
                  type="checkbox"
                  checked={filters.foodAvailable}
                  onChange={(e) =>
                    setFilters({ ...filters, foodAvailable: e.target.checked })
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
                    setFilters({ ...filters, availableOnly: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#590907]"
                />
                Available Beds Only
              </label>
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-3 border-t border-[#E8D2B5]/50 pt-3">
            <button
              type="button"
              onClick={resetAllFilters}
              className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[#6B5B58] hover:bg-slate-100"
            >
              Reset All
            </button>
            <button
              type="button"
              onClick={() => fetchProperties(1, coords, filters)}
              className="rounded-lg bg-[#590907] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#420605]"
            >
              Apply Filters
            </button>
          </div>
        </section>
      )}

      {/* Listings Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#590907] sm:text-2xl">
            Verified properties
          </h2>
          <span className="text-xs font-medium text-[#6B5B58]">
            {pagination.total} {pagination.total === 1 ? "stay" : "stays"} found
          </span>
        </div>

        {loading ? (
          <LoadingState message="Searching verified properties..." />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => fetchProperties(1, coords, filters)}
          />
        ) : properties.length === 0 ? (
          <EmptyState
            title="No verified stays match your search"
            description="Try clearing filters or searching another locality. Owners can list properties from the Owner Dashboard for Admin approval."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((stay) => (
              <article
                key={stay._id}
                className="rounded-2xl border border-[#E8D2B5] bg-[#FDF6EC] p-4 shadow-xs transition hover:shadow-md"
              >
                <img
                  src={stay.photos?.[0]?.url || FALLBACK_IMAGE}
                  alt={stay.name}
                  className="h-48 w-full rounded-xl object-cover"
                />
                <div className="mt-3 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-[#2B1D1B]">{stay.name}</h3>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#5C4D4B]">
                        <MapPin className="h-3.5 w-3.5 text-[#590907]" />
                        {stay.address?.locality}, {stay.address?.city}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E6F6EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E6F43]">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px] text-[#5C4D4B]">
                    <span className="rounded-md bg-white/90 px-2 py-0.5 font-medium">
                      {stay.category}
                    </span>
                    <span className="rounded-md bg-white/90 px-2 py-0.5 font-medium">
                      {stay.occupancyCategory}
                    </span>
                    <span className="rounded-md bg-white/90 px-2 py-0.5 font-medium">
                      {stay.totalAvailableBeds} beds open
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-base font-bold text-[#590907]">
                      ₹{Number(stay.minRent || 0).toLocaleString("en-IN")}/month
                    </span>
                    <Link
                      to={`/properties/${stay._id}`}
                      className="rounded-lg bg-[#590907] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#420605]"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => fetchProperties(pagination.page - 1, coords, filters)}
              className="rounded-lg border border-[#E8D2B5] bg-white px-3 py-1.5 text-xs font-semibold text-[#2B1D1B] disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-xs text-[#6B5B58]">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => fetchProperties(pagination.page + 1, coords, filters)}
              className="rounded-lg border border-[#E8D2B5] bg-white px-3 py-1.5 text-xs font-semibold text-[#2B1D1B] disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

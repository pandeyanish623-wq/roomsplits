import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import PropertyHero from "../components/properties/PropertyHero";
import PropertyFilters from "../components/properties/PropertyFilters";
import PropertyGrid from "../components/properties/PropertyGrid";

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

const INITIAL_WHEN_STATE = {
  mode: "dates",
  date: "",
  flexibility: "Exact date",
  flexWindow: "",
  flexDuration: "",
};

export default function BrowsePropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFromUrl = searchParams.get("category") || "";

  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
    category: categoryFromUrl,
  });
  const [whenState, setWhenState] = useState(INITIAL_WHEN_STATE);
  const [bedsNeeded, setBedsNeeded] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [coords, setCoords] = useState(null);
  const [locationLabel, setLocationLabel] = useState("");
  const [geoStatus, setGeoStatus] = useState("");
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const latestRequestIdRef = useRef(0);

  const fetchProperties = useCallback(
    async (page = 1, activeCoords = coords, activeFilters = filters) => {
      const requestId = ++latestRequestIdRef.current;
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
        if (requestId !== latestRequestIdRef.current) return;
        setProperties(res.data?.data?.properties || []);
        setPagination(
          res.data?.data?.pagination || { page: 1, total: 0, totalPages: 1 }
        );
      } catch (err) {
        if (requestId !== latestRequestIdRef.current) return;
        setError(
          err.response?.data?.message || "Unable to load properties right now."
        );
      } finally {
        if (requestId === latestRequestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [coords, filters]
  );

  useEffect(() => {
    const nextFilters = { ...filters, category: categoryFromUrl };
    setFilters(nextFilters);
    fetchProperties(1, coords, nextFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFromUrl]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProperties(1, coords, filters);
  };

  const handleBedsNeededChange = (nextBeds) => {
    setBedsNeeded(nextBeds);
    setFilters((prev) => ({
      ...prev,
      availableOnly: nextBeds > 0,
    }));
  };

  const handleClearWho = () => {
    setBedsNeeded(0);
    setFilters((prev) => ({
      ...prev,
      roomType: "",
      occupancyCategory: "",
      foodAvailable: false,
      availableOnly: false,
    }));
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
    setWhenState(INITIAL_WHEN_STATE);
    setBedsNeeded(0);
    setCoords(null);
    setLocationLabel("");
    setGeoStatus("");
    if (categoryFromUrl) {
      setSearchParams({});
    }
    fetchProperties(1, null, INITIAL_FILTERS);
  };

  return (
    <div className="space-y-8">
      <PropertyHero
        filters={filters}
        onFiltersChange={setFilters}
        whenState={whenState}
        onWhenStateChange={setWhenState}
        bedsNeeded={bedsNeeded}
        onBedsNeededChange={handleBedsNeededChange}
        onClearWho={handleClearWho}
        onSearchSubmit={handleSearchSubmit}
        loading={loading}
        coords={coords}
        locationLabel={locationLabel}
        geoStatus={geoStatus}
        showFilters={showFilters}
        onUseMyLocation={handleUseMyLocation}
        onClearLocation={clearLocation}
        onToggleFilters={() => setShowFilters((prev) => !prev)}
      />

      {showFilters && (
        <PropertyFilters
          filters={filters}
          onFiltersChange={setFilters}
          onReset={resetAllFilters}
          onApply={() => fetchProperties(1, coords, filters)}
        />
      )}

      <PropertyGrid
        properties={properties}
        pagination={pagination}
        loading={loading}
        error={error}
        onRetry={() => fetchProperties(1, coords, filters)}
        onPageChange={(page) => fetchProperties(page, coords, filters)}
      />
    </div>
  );
}

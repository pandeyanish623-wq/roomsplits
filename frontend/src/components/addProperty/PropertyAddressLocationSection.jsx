import { Compass } from "lucide-react";

export default function PropertyAddressLocationSection({
  form,
  onChange,
  geoStatus,
  onUseCurrentLocation,
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold">Address Line 1</label>
          <input
            type="text"
            required
            value={form.line1}
            onChange={(e) => onChange({ ...form, line1: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">Locality</label>
          <input
            type="text"
            required
            value={form.locality}
            onChange={(e) => onChange({ ...form, locality: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold">City</label>
          <input
            type="text"
            required
            value={form.city}
            onChange={(e) => onChange({ ...form, city: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">State</label>
          <input
            type="text"
            required
            value={form.state}
            onChange={(e) => onChange({ ...form, state: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold">PIN Code</label>
          <input
            type="text"
            required
            maxLength={6}
            value={form.pinCode}
            onChange={(e) => onChange({ ...form, pinCode: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2]/60 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#590907]">
              Exact Property Location (Coordinates)
            </p>
            <p className="text-[11px] text-[#6B5B58]">
              Fetch your current location to auto-fill address &amp;
              coordinates, or enter Latitude and Longitude manually.
            </p>
          </div>
          <button
            type="button"
            onClick={onUseCurrentLocation}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#590907] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#420605]"
          >
            <Compass className="h-3.5 w-3.5" />
            Use Current Location
          </button>
        </div>
        {geoStatus && (
          <p className="text-xs font-medium text-[#590907]">{geoStatus}</p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Latitude</label>
            <input
              type="number"
              step="any"
              required
              placeholder="e.g. 23.344100"
              value={form.latitude}
              onChange={(e) => onChange({ ...form, latitude: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Longitude</label>
            <input
              type="number"
              step="any"
              required
              placeholder="e.g. 85.309600"
              value={form.longitude}
              onChange={(e) => onChange({ ...form, longitude: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>
    </>
  );
}

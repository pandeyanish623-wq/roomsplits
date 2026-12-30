import { Compass } from "lucide-react";
import Button from "../ui/Button";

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
          <label htmlFor="prop-line1" className="block text-xs font-semibold">
            Address Line 1
          </label>
          <input
            id="prop-line1"
            type="text"
            required
            maxLength={200}
            value={form.line1}
            onChange={(e) => onChange({ ...form, line1: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="prop-locality" className="block text-xs font-semibold">
            Locality
          </label>
          <input
            id="prop-locality"
            type="text"
            required
            maxLength={100}
            value={form.locality}
            onChange={(e) => onChange({ ...form, locality: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="prop-city" className="block text-xs font-semibold">
            City
          </label>
          <input
            id="prop-city"
            type="text"
            required
            maxLength={80}
            value={form.city}
            onChange={(e) => onChange({ ...form, city: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="prop-state" className="block text-xs font-semibold">
            State
          </label>
          <input
            id="prop-state"
            type="text"
            required
            maxLength={80}
            value={form.state}
            onChange={(e) => onChange({ ...form, state: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="prop-pin-code" className="block text-xs font-semibold">
            PIN Code
          </label>
          <input
            id="prop-pin-code"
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
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onUseCurrentLocation}
          >
            <Compass className="h-3.5 w-3.5" />
            Use Current Location
          </Button>
        </div>
        {geoStatus && (
          <p className="text-xs font-medium text-[#590907]">{geoStatus}</p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prop-latitude" className="block text-xs font-semibold">
              Latitude
            </label>
            <input
              id="prop-latitude"
              type="number"
              step="any"
              min={-90}
              max={90}
              required
              placeholder="e.g. 23.344100"
              value={form.latitude}
              onChange={(e) => onChange({ ...form, latitude: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prop-longitude" className="block text-xs font-semibold">
              Longitude
            </label>
            <input
              id="prop-longitude"
              type="number"
              step="any"
              min={-180}
              max={180}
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

export default function PropertyBasicDetailsSection({ form, onChange }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="prop-name" className="block text-xs font-semibold">
            Property Name
          </label>
          <input
            id="prop-name"
            type="text"
            required
            minLength={3}
            maxLength={160}
            value={form.name}
            onChange={(e) => onChange({ ...form, name: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="prop-category" className="block text-xs font-semibold">
            Category
          </label>
          <select
            id="prop-category"
            value={form.category}
            onChange={(e) => onChange({ ...form, category: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          >
            <option value="PG">PG</option>
            <option value="Hostel">Hostel</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="prop-occupancy" className="block text-xs font-semibold">
            Occupancy
          </label>
          <select
            id="prop-occupancy"
            value={form.occupancyCategory}
            onChange={(e) =>
              onChange({ ...form, occupancyCategory: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          >
            <option value="Boys">Boys</option>
            <option value="Girls">Girls</option>
            <option value="Co-ed">Co-ed</option>
          </select>
        </div>
        <div>
          <label htmlFor="prop-amenities" className="block text-xs font-semibold">
            Amenities (comma separated)
          </label>
          <input
            id="prop-amenities"
            type="text"
            maxLength={300}
            value={form.amenities}
            onChange={(e) => onChange({ ...form, amenities: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="prop-description" className="block text-xs font-semibold">
          Description
        </label>
        <textarea
          id="prop-description"
          rows={3}
          required
          minLength={10}
          maxLength={3000}
          value={form.description}
          onChange={(e) => onChange({ ...form, description: e.target.value })}
          className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
        />
      </div>
    </>
  );
}

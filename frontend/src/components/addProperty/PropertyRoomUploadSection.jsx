export default function PropertyRoomUploadSection({
  form,
  onChange,
  onPropertyPhotosChange,
  onOwnershipDocsChange,
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="sm:col-span-2">
          <label htmlFor="prop-room-type" className="block text-xs font-semibold">
            Room Type
          </label>
          <input
            id="prop-room-type"
            type="text"
            required
            maxLength={60}
            value={form.roomType}
            onChange={(e) => onChange({ ...form, roomType: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="prop-monthly-rent" className="block text-xs font-semibold">
            Monthly Rent (₹)
          </label>
          <input
            id="prop-monthly-rent"
            type="number"
            required
            min={500}
            value={form.monthlyRent}
            onChange={(e) =>
              onChange({ ...form, monthlyRent: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="prop-security-deposit" className="block text-xs font-semibold">
            Security Deposit (₹)
          </label>
          <input
            id="prop-security-deposit"
            type="number"
            required
            min={0}
            value={form.securityDeposit}
            onChange={(e) =>
              onChange({ ...form, securityDeposit: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="prop-photos" className="block text-xs font-semibold">
            Property Photos (optional, max 5 MB each)
          </label>
          <input
            id="prop-photos"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) =>
              onPropertyPhotosChange(Array.from(e.target.files || []))
            }
            className="mt-1 block w-full text-xs text-[#6B5B58]"
          />
        </div>
        <div>
          <label htmlFor="prop-ownership-docs" className="block text-xs font-semibold">
            Ownership / Authorization Proof (Image/PDF, max 5 MB each)
          </label>
          <input
            id="prop-ownership-docs"
            type="file"
            multiple
            required
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={(e) =>
              onOwnershipDocsChange(Array.from(e.target.files || []))
            }
            className="mt-1 block w-full text-xs text-[#6B5B58]"
          />
        </div>
      </div>
    </>
  );
}

export default function OwnerTermsSection({
  terms,
  termsAccepted,
  onTermsAcceptedChange,
}) {
  return (
    <div className="rounded-xl border border-[#E8D2B5] bg-[#FAF7F2] p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#590907]">
          RoomSplits Owner Terms &amp; Conditions
        </h2>
        <span className="text-[11px] text-[#6B5B58]">
          Last Updated: {terms?.lastUpdated || "10 December 2026"}
        </span>
      </div>

      <div className="mt-3 max-h-60 space-y-3 overflow-y-auto rounded-lg border border-[#E8D2B5]/70 bg-white p-3 text-xs text-[#2B1D1B]">
        {terms?.sections?.map((sec) => (
          <div key={sec.number}>
            <p className="font-bold text-[#590907]">
              {sec.number}. {sec.title}
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#5C4D4B]">
              {sec.points.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <label className="mt-3 flex items-start gap-2.5 text-xs font-medium text-[#2B1D1B]">
        <input
          type="checkbox"
          checked={termsAccepted}
          onChange={(e) => onTermsAcceptedChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#590907]"
        />
        <span>
          I have read, understood, and voluntarily agree to the RoomSplits Owner
          Terms &amp; Conditions.
        </span>
      </label>
    </div>
  );
}

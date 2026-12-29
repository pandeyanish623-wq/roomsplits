import { Link } from "react-router-dom";
import { CheckCircle2, MapPin } from "lucide-react";
import { getButtonClasses } from "../ui/Button";

export const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80";

export default function PropertyCard({ stay }) {
  return (
    <article className="rs-property-card-hover group rounded-2xl p-4">
      <div className="overflow-hidden rounded-xl">
        <img
          src={stay.photos?.[0]?.url || FALLBACK_IMAGE}
          alt={stay.name}
          loading="lazy"
          decoding="async"
          className="h-48 w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.04]"
        />
      </div>
      <div className="mt-3 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="rs-property-card-title font-bold text-[#2B1D1B]">{stay.name}</h3>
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
          <span className="rounded-md bg-white/90 px-2 py-0.5 font-medium tabular-nums">
            {stay.totalAvailableBeds} beds open
          </span>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-base font-bold text-[#590907] tabular-nums">
            ₹{Number(stay.minRent || 0).toLocaleString("en-IN")}
            <span className="text-xs font-normal text-[#6B5B58]"> / month</span>
          </span>
          <Link
            to={`/properties/${stay._id}`}
            className={getButtonClasses({ variant: "primary", size: "sm" })}
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}

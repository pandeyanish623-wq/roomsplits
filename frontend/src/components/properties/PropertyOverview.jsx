import { CheckCircle2, MapPin, ShieldCheck, Utensils } from "lucide-react";
import { getButtonClasses } from "../ui/Button";
import ReflectiveCard from "../ui/ReflectiveCard";

export default function PropertyOverview({ property, mapUrl }) {
  return (
    <ReflectiveCard
      theme="roomsplits"
      tint="#E8D2B5"
      width="100%"
      height="auto"
      radius={24}
      webcam={false}
      enableTilt={true}
      tiltStrength={1.8}
      metalness={0.5}
      roughness={0.38}
      warp={0.35}
      shine={0.55}
      glare={0.38}
      className="p-6"
    >
      <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#E8D2B5]/70 px-2.5 py-0.5 text-xs font-semibold text-[#590907]">
              {property.category}
            </span>
            <span className="rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-xs font-semibold text-[#2B1D1B]">
              {property.occupancyCategory}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6EC] px-2.5 py-0.5 text-xs font-semibold text-[#1E6F43]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verified Listing
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#590907] sm:text-3xl">
            {property.name}
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[#6B5B58]">
            <MapPin className="h-4 w-4 text-[#590907]" />
            {property.address?.locality}, {property.address?.city},{" "}
            {property.address?.state} - {property.address?.pinCode}
          </p>
        </div>

        {mapUrl && (
          <a
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            className={getButtonClasses({
              variant: "secondary",
              size: "sm",
              className: "min-h-[44px] sm:min-h-0 border-[#E8D2B5] text-[#590907]",
            })}
          >
            View Approximate Map
          </a>
        )}
      </div>

      <p className="text-sm leading-relaxed text-[#2B1D1B]">
        {property.description}
      </p>

      {property.amenities?.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-[#590907]">Amenities</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {property.amenities.map((item) => (
              <span
                key={item}
                className="rounded-lg border border-[#E8D2B5] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#2B1D1B]"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 border-t border-[#E8D2B5]/60 pt-4 sm:grid-cols-2">
        <div className="space-y-1">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#590907]">
            <Utensils className="h-4 w-4" />
            Food &amp; Meals
          </h3>
          <p className="text-xs text-[#6B5B58]">
            {property.food?.available
              ? `${property.food.planType || "Meals available"} ${
                  property.food.monthlyCharge
                    ? `(₹${property.food.monthlyCharge}/month)`
                    : "(Included)"
                }`
              : "No meal plan listed"}
          </p>
        </div>

        <div className="space-y-1">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#590907]">
            <ShieldCheck className="h-4 w-4" />
            House Rules
          </h3>
          <p className="text-xs text-[#6B5B58]">
            {property.rules?.gateTiming
              ? `Gate timing: ${property.rules.gateTiming}. `
              : ""}
            {property.rules?.visitorPolicy ||
              "Standard PG/Hostel visitor policy applies."}
          </p>
        </div>
        </div>
      </div>
    </ReflectiveCard>
  );
}

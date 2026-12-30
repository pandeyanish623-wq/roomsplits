import { FALLBACK_IMAGE } from "./PropertyCard";
import { getSafeExternalUrl } from "../../utils/security";

export default function PropertyGallery({
  photos = [],
  propertyName,
  activePhotoIndex,
  onSelectPhoto,
}) {
  const mainPhoto =
    getSafeExternalUrl(photos[activePhotoIndex]?.url) ||
    getSafeExternalUrl(photos[0]?.url) ||
    FALLBACK_IMAGE;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E8D2B5] bg-white">
      <img
        src={mainPhoto}
        alt={propertyName}
        className="h-72 w-full object-cover sm:h-96"
      />
      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto border-t border-[#E8D2B5]/60 bg-[#FAF7F2] p-3">
          {photos.map((photo, idx) => {
            const safeThumbUrl = getSafeExternalUrl(photo.url) || FALLBACK_IMAGE;
            return (
              <button
                key={photo.url || idx}
                type="button"
                onClick={() => onSelectPhoto(idx)}
                className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  idx === activePhotoIndex
                    ? "border-[#590907]"
                    : "border-transparent opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={safeThumbUrl}
                  alt={`${propertyName} ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Camera, ChevronRight, Trash2 } from "lucide-react";
import Button from "../ui/Button";
import { getInitials } from "../common/ProfileMenu";
import { getProfileFields } from "./profileFields";

export default function ProfileEditMode({
  user,
  details,
  completion,
  onSelectField,
  onAvatarSelect,
  onAvatarRemove,
  onCancel,
  onDone,
}) {
  const fileInputRef = useRef(null);
  const fields = getProfileFields(user.role);
  const { completed, total } = completion;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-6 sm:space-y-8">
      <div className="sticky top-16 z-20 -mx-4 flex items-center border-b border-[var(--rs-cream-beige)]/70 bg-[#FAF7F2]/95 px-4 py-2 backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-[var(--rs-burgundy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Profile</span>
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Sticky Avatar Column */}
        <div className="flex flex-col items-center lg:col-span-4 lg:sticky lg:top-24">
          <div className="relative">
            <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full bg-[var(--rs-burgundy)] text-4xl font-bold text-[var(--rs-warm-bg)] shadow-sm">
              {details.avatarUrl ? (
                <img
                  src={details.avatarUrl}
                  alt={user.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(user.fullName)
              )}
            </div>

            <input
              ref={fileInputRef}
              id="profile-avatar-upload"
              type="file"
              aria-label="Upload profile photo"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onAvatarSelect(file);
                e.target.value = "";
              }}
              className="sr-only"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-2 left-1/2 inline-flex min-h-[44px] sm:min-h-[38px] -translate-x-1/2 items-center gap-1.5 rounded-full border border-[var(--rs-cream-beige)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--rs-ink)] shadow-md hover:bg-[var(--rs-warm-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5 text-[var(--rs-burgundy)]" />
              <span>{details.avatarUrl ? "Change" : "Add"}</span>
            </button>
          </div>

          {details.avatarUrl && (
            <button
              type="button"
              onClick={onAvatarRemove}
              className="mt-5 inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[var(--rs-muted)] hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove photo</span>
            </button>
          )}
        </div>

        {/* Right 2-Column Field List */}
        <div className="space-y-6 lg:col-span-8">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[var(--rs-ink)] sm:text-3xl">
              My profile
            </h1>
            <p className="text-sm leading-relaxed text-[var(--rs-muted)]">
              Verified owners and tenants see these details when reviewing visit
              and booking requests.{" "}
              <Link
                to="/privacy-policy"
                className="font-semibold text-[var(--rs-burgundy)] underline underline-offset-2 hover:text-[var(--rs-burgundy-hover)]"
              >
                Privacy
              </Link>
            </p>
            <p className="inline-block rounded-xl border border-[var(--rs-cream-beige)] bg-white px-3 py-1.5 text-xs text-[var(--rs-muted)]">
              Saved on this browser while cloud profile sync is being set up.
            </p>
          </div>

          <div className="grid gap-x-6 sm:grid-cols-2">
            {fields.map((field) => {
              const Icon = field.icon;
              const rawValue = details[field.key];
              const hasValue =
                rawValue !== undefined &&
                rawValue !== null &&
                String(rawValue).trim() !== "";

              return (
                <button
                  key={field.key}
                  type="button"
                  onClick={() => onSelectField(field)}
                  className="flex min-h-[64px] w-full items-center justify-between gap-3 border-b border-[var(--rs-cream-beige)]/75 px-2 py-3.5 text-left transition-colors hover:bg-[var(--rs-cream-beige)]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 rounded-lg cursor-pointer"
                >
                  <span className="flex min-w-0 items-start gap-3">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--rs-burgundy)]" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-[var(--rs-ink)]">
                        {field.label}
                      </span>
                      <span
                        className={`mt-0.5 block truncate text-xs ${
                          hasValue
                            ? "font-medium text-[var(--rs-ink)]"
                            : "text-[var(--rs-muted)]"
                        }`}
                      >
                        {hasValue ? rawValue : field.placeholder}
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--rs-muted)]" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="sticky bottom-0 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--rs-cream-beige)] bg-white px-4 py-3 shadow-md sm:px-6">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[var(--rs-ink)] tabular-nums">
            {completed} of {total} added
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="min-h-[44px] sm:min-h-[38px] text-[var(--rs-muted)]"
          >
            Cancel
          </Button>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={onDone}
          className="min-h-[44px] px-6"
        >
          Done
        </Button>
      </div>
    </div>
  );
}

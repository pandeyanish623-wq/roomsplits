import { Link } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Button, { getButtonClasses } from "../ui/Button";
import { getDashboardPath, getInitials } from "../common/ProfileMenu";
import { getProfileFields, ROLE_LABELS } from "./profileFields";
import MobileProfileHub from "./MobileProfileHub";

export default function ProfileOverview({
  user,
  details,
  completion,
  onEnterEditMode,
  onSignOut,
}) {
  const dashboardPath = getDashboardPath(user.role);
  const roleLabel = ROLE_LABELS[user.role] || user.role;
  const isEmailVerified = user?.isEmailVerified === true;
  const fields = getProfileFields(user.role);
  const { completed, total, percent } = completion;

  return (
    <>
      <div className="md:hidden">
        <MobileProfileHub
          user={user}
          details={details}
          completion={completion}
          onEnterEditMode={onEnterEditMode}
          onSignOut={onSignOut}
        />
      </div>

      <div className="mx-auto hidden max-w-5xl md:block">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        {/* Left Navigation Rail (Horizontal tabs on mobile) */}
        <nav
          aria-label="Profile navigation"
          className="flex gap-2 overflow-x-auto pb-1 lg:w-56 lg:shrink-0 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          <span className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl bg-[var(--rs-cream-beige)]/70 px-3.5 py-2.5 text-sm font-semibold text-[var(--rs-burgundy)]">
            <UserRound className="h-4 w-4 shrink-0" />
            <span>About me</span>
          </span>

          <Link
            to={dashboardPath}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--rs-muted)] transition-colors hover:bg-[var(--rs-cream-beige)]/35 hover:text-[var(--rs-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          >
            <LayoutDashboard className="h-4 w-4 shrink-0 text-[var(--rs-burgundy)]" />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/forgot-password"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--rs-muted)] transition-colors hover:bg-[var(--rs-cream-beige)]/35 hover:text-[var(--rs-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
          >
            <HelpCircle className="h-4 w-4 shrink-0 text-[var(--rs-burgundy)]" />
            <span>Security &amp; Help</span>
          </Link>
        </nav>

        {/* Main Content */}
        <div className="min-w-0 flex-1 space-y-8">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-[var(--rs-ink)] sm:text-3xl">
              About me
            </h1>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onEnterEditMode()}
              className="min-h-[44px] sm:min-h-[38px] border-[var(--rs-cream-beige)]"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </Button>
          </div>

          {/* Hero 2-Column Grid */}
          <div className="grid items-center gap-6 lg:grid-cols-12">
            {/* Left Identity Card */}
            <div className="rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-6 text-center shadow-xs lg:col-span-5">
              <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[var(--rs-burgundy)] text-2xl font-bold text-[var(--rs-warm-bg)]">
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

              <h2 className="mt-4 truncate text-xl font-bold text-[var(--rs-ink)]">
                {user.fullName}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-[var(--rs-muted)]">
                {roleLabel}
              </p>
              <p className="mt-1 truncate text-xs text-[var(--rs-muted)]">
                {user.email}
              </p>
              {user.phone && (
                <p className="mt-0.5 text-xs text-[var(--rs-muted)] tabular-nums">
                  {user.phone}
                </p>
              )}

              <div className="mt-4 flex justify-center">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    isEmailVerified
                      ? "bg-[#E6F6EC] text-[#1E6F43]"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {isEmailVerified ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5" />
                  )}
                  {isEmailVerified ? "Verified Account" : "Unverified Email"}
                </span>
              </div>
            </div>

            {/* Right Completion / Summary Callout */}
            <div className="space-y-4 lg:col-span-7">
              {percent < 100 ? (
                <div className="space-y-4 rounded-3xl border border-[var(--rs-cream-beige)]/80 bg-white p-6 shadow-xs">
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-bold text-[var(--rs-ink)]">
                      Complete your profile
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--rs-muted)]">
                      Your RoomSplits profile helps verified owners and tenants
                      get to know you before visits and bookings.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[var(--rs-ink)] tabular-nums">
                        {completed} of {total} added
                      </span>
                      <span className="text-[var(--rs-burgundy)] tabular-nums">
                        {percent}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--rs-cream-beige)]/55">
                      <div
                        className="h-full rounded-full bg-[var(--rs-burgundy)] transition-[width] duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => onEnterEditMode()}
                  >
                    {completed === 0 ? "Get started" : "Continue editing"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-3 rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-6 shadow-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F6EC] px-3 py-1 text-xs font-semibold text-[#1E6F43]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Profile complete
                  </span>
                  <h2 className="text-xl font-bold text-[var(--rs-ink)]">
                    All {total} details added
                  </h2>
                  <p className="text-sm text-[var(--rs-muted)]">
                    Your RoomSplits profile is ready for upcoming visits and
                    bookings.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onEnterEditMode()}
                    className="min-h-[44px] sm:min-h-[38px] border-[var(--rs-cream-beige)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit profile</span>
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Saved Details Summary Grid (shown when 1+ fields completed) */}
          {completed > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--rs-ink)]">
                Profile details
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {fields.map((field) => {
                  const Icon = field.icon;
                  const val = details[field.key];
                  const hasValue =
                    val !== undefined &&
                    val !== null &&
                    String(val).trim() !== "";

                  if (hasValue) {
                    return (
                      <div
                        key={field.key}
                        className="flex items-start gap-3 rounded-2xl border border-[var(--rs-cream-beige)]/80 bg-white p-4"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--rs-cream-beige)]/45 text-[var(--rs-burgundy)]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[var(--rs-muted)]">
                            {field.label}
                          </p>
                          <p className="mt-0.5 break-words text-sm font-semibold text-[var(--rs-ink)]">
                            {val}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={field.key}
                      type="button"
                      onClick={() => onEnterEditMode(field.key)}
                      className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] p-4 text-left transition-colors hover:bg-[var(--rs-cream-beige)]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[var(--rs-muted)]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="truncate text-sm font-medium text-[var(--rs-muted)]">
                          Add {field.label.toLowerCase()}
                        </span>
                      </span>
                      <Plus className="h-4 w-4 shrink-0 text-[var(--rs-burgundy)]" />
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Bottom Quick-Actions Section */}
          <section className="rounded-3xl border border-[var(--rs-cream-beige)] bg-white px-5 py-2 shadow-xs">
            <div className="divide-y divide-[var(--rs-cream-beige)]/60">
              <Link
                to={dashboardPath}
                className="flex min-h-[52px] items-center justify-between gap-3 py-3 text-sm font-semibold text-[var(--rs-ink)] transition-colors hover:text-[var(--rs-burgundy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 rounded-lg"
              >
                <span className="flex items-center gap-3">
                  <LayoutDashboard className="h-4 w-4 text-[var(--rs-burgundy)]" />
                  <span>Go to Dashboard</span>
                </span>
                <ChevronRight className="h-4 w-4 text-[var(--rs-muted)]" />
              </Link>

              {user.role === "owner" && (
                <Link
                  to="/owner/kyc"
                  className="flex min-h-[52px] items-center justify-between gap-3 py-3 text-sm font-semibold text-[var(--rs-ink)] transition-colors hover:text-[var(--rs-burgundy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 rounded-lg"
                >
                  <span className="flex items-center gap-3">
                    <ShieldCheck className="h-4 w-4 text-[var(--rs-burgundy)]" />
                    <span>Owner KYC Verification</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[var(--rs-muted)]" />
                </Link>
              )}

              <Link
                to="/forgot-password"
                className="flex min-h-[52px] items-center justify-between gap-3 py-3 text-sm font-semibold text-[var(--rs-ink)] transition-colors hover:text-[var(--rs-burgundy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 rounded-lg"
              >
                <span className="flex items-center gap-3">
                  <KeyRound className="h-4 w-4 text-[var(--rs-burgundy)]" />
                  <span>Reset Password</span>
                </span>
                <ChevronRight className="h-4 w-4 text-[var(--rs-muted)]" />
              </Link>

              <div className="py-3">
                <button
                  type="button"
                  onClick={onSignOut}
                  className={getButtonClasses({
                    variant: "ghost",
                    size: "md",
                    className:
                      "w-full justify-start text-red-700 hover:bg-red-50 hover:text-red-800",
                  })}
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
      </div>
    </>
  );
}

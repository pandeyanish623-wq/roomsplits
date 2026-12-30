import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  FileText,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  UserRound,
  UserRoundCheck,
} from "lucide-react";
import Button from "../ui/Button";
import { APPLE_EASE, APPLE_SPRING } from "../ui/motionConfig";
import { getDashboardPath, getInitials } from "../common/ProfileMenu";
import { getProfileFields, ROLE_LABELS } from "./profileFields";

const MotionLink = motion.create(Link);

function supportsFineHover() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches)
  );
}

export default function MobileProfileHub({
  user,
  details,
  completion,
  onEnterEditMode,
  onSignOut,
}) {
  const [view, setView] = useState("hub");
  const [hoveredRow, setHoveredRow] = useState(null);
  const prefersReducedMotion = useReducedMotion();

  const dashboardPath = getDashboardPath(user.role);
  const roleLabel = ROLE_LABELS[user.role] || user.role;
  const isEmailVerified = user?.isEmailVerified === true;
  const fields = getProfileFields(user.role);
  const { completed, total, percent } = completion;

  const dashCard =
    user.role === "owner"
      ? { label: "My Listings", icon: Building2, to: "/owner/dashboard" }
      : user.role === "admin"
      ? { label: "Admin Console", icon: ShieldCheck, to: "/admin/dashboard" }
      : { label: "My Visits", icon: CalendarCheck2, to: "/tenant/dashboard" };

  const highlightCard =
    user.role === "owner"
      ? {
          title: "Add a new property",
          subtitle: "List another PG or hostel room on RoomSplits.",
          to: "/owner/properties/new",
        }
      : user.role === "admin"
      ? {
          title: "Manage platform",
          subtitle: "Review properties, owners, and platform activity.",
          to: "/admin/dashboard",
        }
      : {
          title: "List your property",
          subtitle:
            "Own a PG or hostel? Publish your stay and connect with verified tenants.",
          to: "/register",
        };

  const DashIcon = dashCard.icon;

  const rowTapProps = prefersReducedMotion
    ? {}
    : {
        whileTap: {
          scale: 0.985,
          backgroundColor: "rgba(89, 9, 7, 0.06)",
        },
        transition: { duration: 0.14, ease: APPLE_EASE },
      };

  const cardTapProps = prefersReducedMotion
    ? {}
    : {
        whileTap: { scale: 0.98 },
        transition: { type: "spring", stiffness: 460, damping: 32 },
      };

  const renderActionRow = ({
    id,
    label,
    icon: Icon,
    onClick,
    to,
    hideChevron = false,
    destructive = false,
  }) => {
    const isHovered = hoveredRow === id;
    const sharedClass =
      "relative flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl px-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer";

    const inner = (
      <>
        {isHovered && !prefersReducedMotion && (
          <motion.span
            layoutId="rs-profile-row-hover"
            transition={APPLE_SPRING}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl bg-[var(--rs-cream-beige)]/45"
          />
        )}
        <span className="relative z-10 flex items-center gap-3.5 min-w-0">
          <Icon
            className={`h-5 w-5 shrink-0 ${
              destructive ? "text-[var(--rs-burgundy)]" : "text-[#2B1D1B]"
            }`}
            strokeWidth={1.7}
          />
          <span
            className={`truncate text-[15px] font-medium ${
              destructive ? "text-[var(--rs-burgundy)]" : "text-[#2B1D1B]"
            }`}
          >
            {label}
          </span>
        </span>
        {!hideChevron && (
          <motion.span
            animate={
              isHovered && !prefersReducedMotion ? { x: 2 } : { x: 0 }
            }
            transition={{ duration: 0.16, ease: APPLE_EASE }}
            className="relative z-10 shrink-0 text-[#2B1D1B]/45"
          >
            <ChevronRight className="h-4 w-4" />
          </motion.span>
        )}
      </>
    );

    const hoverEvents = {
      onPointerEnter: (e) => {
        if (e.pointerType === "mouse" && supportsFineHover()) {
          setHoveredRow(id);
        }
      },
      onPointerLeave: () => {
        setHoveredRow((cur) => (cur === id ? null : cur));
      },
    };

    if (to) {
      return (
        <MotionLink
          key={id}
          to={to}
          onClick={() => setHoveredRow(null)}
          className={sharedClass}
          {...hoverEvents}
          {...rowTapProps}
        >
          {inner}
        </MotionLink>
      );
    }

    return (
      <motion.button
        key={id}
        type="button"
        onClick={() => {
          setHoveredRow(null);
          onClick?.();
        }}
        className={sharedClass}
        {...hoverEvents}
        {...rowTapProps}
      >
        {inner}
      </motion.button>
    );
  };

  const viewTransition = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, x: view === "hub" ? -16 : 24 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: view === "hub" ? 16 : -24 },
        transition: { duration: 0.2, ease: APPLE_EASE },
      };

  return (
    <div className="pb-4">
      <AnimatePresence mode="wait">
        {view === "hub" && (
          <motion.div
            key="mobile-profile-hub"
            {...viewTransition}
            className="space-y-4"
          >
            {/* Top Row */}
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-[#2B1D1B]">
                Profile
              </h1>
              <motion.button
                type="button"
                aria-label="Edit profile"
                onClick={() => onEnterEditMode()}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rs-cream-beige)]/80 bg-white text-[var(--rs-ink)] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
              >
                <Pencil className="h-4 w-4 text-[var(--rs-burgundy)]" />
              </motion.button>
            </div>

            {/* Hero Identity Card */}
            <motion.button
              type="button"
              onClick={() => setView("about")}
              className="w-full rounded-3xl border border-[var(--rs-cream-beige)]/60 bg-white p-6 text-center shadow-[0_8px_28px_rgba(43,29,27,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
              {...cardTapProps}
            >
              <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#F4E6E4] text-3xl font-bold text-[var(--rs-burgundy)]">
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

              <h2 className="mt-4 truncate text-2xl font-bold text-[#2B1D1B]">
                {user.fullName}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-[var(--rs-muted)]">
                {roleLabel}
              </p>

              <div className="mt-3 flex justify-center">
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
            </motion.button>

            {/* 2-Column Feature Cards Row */}
            <div className="grid grid-cols-2 gap-3">
              <MotionLink
                to={dashCard.to}
                className="rounded-3xl border border-[var(--rs-cream-beige)]/70 bg-white p-4 text-center shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
                {...cardTapProps}
              >
                <span className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBF3E8] text-[var(--rs-burgundy)]">
                  <DashIcon className="h-5 w-5" />
                </span>
                <span className="block text-sm font-semibold text-[#2B1D1B]">
                  {dashCard.label}
                </span>
              </MotionLink>

              <motion.button
                type="button"
                onClick={() => setView("about")}
                className="relative rounded-3xl border border-[var(--rs-cream-beige)]/70 bg-white p-4 text-center shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                {...cardTapProps}
              >
                <span
                  className={`absolute top-3 right-3 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                    percent === 100
                      ? "bg-[#E6F6EC] text-[#1E6F43]"
                      : "bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)]"
                  }`}
                >
                  {percent === 100 ? "DONE" : `${percent}%`}
                </span>
                <span className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4E6E4] text-[var(--rs-burgundy)]">
                  <UserRoundCheck className="h-5 w-5" />
                </span>
                <span className="block text-sm font-semibold text-[#2B1D1B]">
                  About me
                </span>
                <span className="mt-0.5 block text-[11px] text-[var(--rs-muted)] tabular-nums">
                  {completed} of {total} added
                </span>
              </motion.button>
            </div>

            {/* Full-Width Horizontal Highlight Card */}
            <MotionLink
              to={highlightCard.to}
              className="flex items-center gap-4 rounded-3xl border border-[var(--rs-cream-beige)]/70 bg-white p-4 text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
              {...cardTapProps}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--rs-cream-beige)]/55 text-[var(--rs-burgundy)]">
                <Building2 className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-[#2B1D1B]">
                  {highlightCard.title}
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-[var(--rs-muted)]">
                  {highlightCard.subtitle}
                </span>
              </span>
            </MotionLink>

            {/* Grouped Action Rows (SS3 Style) */}
            <div
              onPointerLeave={() => setHoveredRow(null)}
              className="pt-1"
            >
              <div className="space-y-0.5">
                {renderActionRow({
                  id: "account",
                  label: "Account settings",
                  icon: Settings,
                  onClick: () => onEnterEditMode(),
                })}
                {renderActionRow({
                  id: "about",
                  label: "View & complete profile",
                  icon: UserRound,
                  onClick: () => setView("about"),
                })}
                {renderActionRow({
                  id: "dashboard",
                  label: "Dashboard",
                  icon: LayoutDashboard,
                  to: dashboardPath,
                })}
                {renderActionRow({
                  id: "security",
                  label: "Security & password",
                  icon: ShieldCheck,
                  onClick: () => setView("security"),
                })}
              </div>

              <div className="my-2 border-t border-[var(--rs-cream-beige)]/80" />

              <div className="space-y-0.5">
                {renderActionRow({
                  id: "help",
                  label: "Get help",
                  icon: HelpCircle,
                  to: "/contact",
                })}
                {renderActionRow({
                  id: "legal",
                  label: "Privacy & legal",
                  icon: FileText,
                  to: "/privacy-policy",
                })}
                {renderActionRow({
                  id: "logout",
                  label: "Log out",
                  icon: LogOut,
                  onClick: onSignOut,
                  hideChevron: true,
                  destructive: true,
                })}
              </div>
            </div>
          </motion.div>
        )}

        {view === "about" && (
          <motion.div
            key="mobile-profile-about"
            {...viewTransition}
            className="space-y-5"
          >
            <div className="sticky top-16 z-20 -mx-4 flex items-center justify-between border-b border-[var(--rs-cream-beige)]/70 bg-[#FAF7F2]/95 px-4 py-2 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setView("hub")}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-[var(--rs-burgundy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Profile</span>
              </button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onEnterEditMode()}
                className="min-h-[40px] border-[var(--rs-cream-beige)]"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Button>
            </div>

            <div className="space-y-4 rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-5 shadow-xs">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-[var(--rs-ink)]">
                  {percent < 100 ? "Complete your profile" : "Profile complete"}
                </h2>
                <p className="text-xs leading-relaxed text-[var(--rs-muted)]">
                  Your RoomSplits profile helps verified owners and tenants get
                  to know you before visits and bookings.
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
                className="w-full"
              >
                {completed === 0 ? "Get started" : "Edit profile fields"}
              </Button>
            </div>

            <div className="space-y-2.5">
              {fields.map((field) => {
                const Icon = field.icon;
                const val = details[field.key];
                const hasValue =
                  val !== undefined &&
                  val !== null &&
                  String(val).trim() !== "";

                if (hasValue) {
                  return (
                    <button
                      key={field.key}
                      type="button"
                      onClick={() => onEnterEditMode(field.key)}
                      className="flex min-h-[56px] w-full items-start gap-3 rounded-2xl border border-[var(--rs-cream-beige)]/80 bg-white p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--rs-cream-beige)]/45 text-[var(--rs-burgundy)]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-medium text-[var(--rs-muted)]">
                          {field.label}
                        </span>
                        <span className="mt-0.5 block break-words text-sm font-semibold text-[var(--rs-ink)]">
                          {val}
                        </span>
                      </span>
                      <Pencil className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--rs-muted)]" />
                    </button>
                  );
                }

                return (
                  <button
                    key={field.key}
                    type="button"
                    onClick={() => onEnterEditMode(field.key)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--rs-cream-beige)] bg-white/80 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--rs-warm-bg)] text-[var(--rs-muted)]">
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
          </motion.div>
        )}

        {view === "security" && (
          <motion.div
            key="mobile-profile-security"
            {...viewTransition}
            className="space-y-5"
          >
            <div className="sticky top-16 z-20 -mx-4 flex items-center border-b border-[var(--rs-cream-beige)]/70 bg-[#FAF7F2]/95 px-4 py-2 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setView("hub")}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-[var(--rs-burgundy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Profile</span>
              </button>
            </div>

            <div className="rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-5 shadow-xs space-y-2">
              <h2 className="text-xl font-bold text-[var(--rs-ink)]">
                Security &amp; Help
              </h2>
              <p className="truncate text-xs text-[var(--rs-muted)]">
                Signed in as{" "}
                <strong className="text-[var(--rs-ink)]">{user.email}</strong>
              </p>
              {user.phone && (
                <p className="text-xs text-[var(--rs-muted)] tabular-nums">
                  Phone: {user.phone}
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-[var(--rs-cream-beige)] bg-white px-5 py-2 shadow-xs">
              <div className="divide-y divide-[var(--rs-cream-beige)]/60">
                <Link
                  to="/forgot-password"
                  className="flex min-h-[52px] items-center justify-between gap-3 py-3 text-sm font-semibold text-[var(--rs-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 rounded-lg"
                >
                  <span className="flex items-center gap-3">
                    <KeyRound className="h-4 w-4 text-[var(--rs-burgundy)]" />
                    <span>Reset Password</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[var(--rs-muted)]" />
                </Link>

                {user.role === "owner" && (
                  <Link
                    to="/owner/kyc"
                    className="flex min-h-[52px] items-center justify-between gap-3 py-3 text-sm font-semibold text-[var(--rs-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 rounded-lg"
                  >
                    <span className="flex items-center gap-3">
                      <ShieldCheck className="h-4 w-4 text-[var(--rs-burgundy)]" />
                      <span>Owner KYC Verification</span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-[var(--rs-muted)]" />
                  </Link>
                )}

                <Link
                  to="/contact"
                  className="flex min-h-[52px] items-center justify-between gap-3 py-3 text-sm font-semibold text-[var(--rs-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 rounded-lg"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="h-4 w-4 text-[var(--rs-burgundy)]" />
                    <span>Contact Support</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[var(--rs-muted)]" />
                </Link>

                <Link
                  to="/privacy-policy"
                  className="flex min-h-[52px] items-center justify-between gap-3 py-3 text-sm font-semibold text-[var(--rs-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 rounded-lg"
                >
                  <span className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-[var(--rs-burgundy)]" />
                    <span>Privacy Policy</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[var(--rs-muted)]" />
                </Link>

                <Link
                  to="/terms"
                  className="flex min-h-[52px] items-center justify-between gap-3 py-3 text-sm font-semibold text-[var(--rs-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 rounded-lg"
                >
                  <span className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-[var(--rs-burgundy)]" />
                    <span>Terms &amp; Conditions</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[var(--rs-muted)]" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

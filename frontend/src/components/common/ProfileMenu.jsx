import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  AlertCircle,
  Bell,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  FileCheck2,
  Globe,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
  UserPlus,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { APPLE_EASE } from "../ui/motionConfig";

export function getInitials(fullName = "") {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "RS";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getDashboardPath(role) {
  if (role === "owner") return "/owner/dashboard";
  if (role === "admin") return "/admin/dashboard";
  return "/tenant/dashboard";
}

const ITEM_CLASS =
  "flex min-h-[42px] sm:min-h-[36px] cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--rs-ink)] outline-none transition-colors hover:bg-[var(--rs-warm-bg)] focus-visible:bg-[var(--rs-warm-bg)] focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40";

export default function ProfileMenu({ unreadCount = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardPath = getDashboardPath(user?.role);
  const isAdmin = user?.role === "admin";
  const isOwner = user?.role === "owner";
  const isEmailVerified = user?.isEmailVerified === true;

  const handleSignOut = async () => {
    try {
      await logout();
    } finally {
      toast.success("Signed out");
      navigate("/");
    }
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label="Account and settings"
          className="relative inline-flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white active:scale-[0.92] motion-reduce:active:scale-100 transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-cream-beige)] cursor-pointer"
        >
          <Settings className="h-4.5 w-4.5 text-white" />
          {user && unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[var(--rs-cream-beige)]"
            />
          )}
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="z-50 w-72 max-w-[calc(100vw-24px)] rounded-2xl border border-[var(--rs-cream-beige)] bg-white p-2 text-[var(--rs-ink)] shadow-xl outline-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.16, ease: APPLE_EASE }}
          >
            {user ? (
              <>
                {/* Compact Header Row */}
                <div className="flex items-center gap-3 border-b border-[var(--rs-cream-beige)]/60 px-3 py-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--rs-burgundy)] text-xs font-bold text-[var(--rs-warm-bg)]">
                    {getInitials(user.fullName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[var(--rs-ink)]">
                        {user.fullName}
                      </p>
                      <span className="shrink-0 rounded-full bg-[var(--rs-cream-beige)]/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--rs-burgundy)]">
                        {user.role}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[var(--rs-muted)]">
                      {user.email}
                    </p>
                    <p
                      className={`mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium ${
                        isEmailVerified ? "text-[#1E6F43]" : "text-amber-700"
                      }`}
                    >
                      {isEmailVerified ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <AlertCircle className="h-3 w-3" />
                      )}
                      {isEmailVerified ? "Email verified" : "Verification pending"}
                    </p>
                  </div>
                </div>

                {/* Activity & Profile */}
                <div className="py-1">
                  <DropdownMenu.Item asChild>
                    <Link to={dashboardPath} className={ITEM_CLASS}>
                      {isAdmin ? (
                        <LayoutDashboard className="h-4 w-4 text-[var(--rs-burgundy)]" />
                      ) : (
                        <CalendarCheck2 className="h-4 w-4 text-[var(--rs-burgundy)]" />
                      )}
                      <span>
                        {isAdmin ? "Admin Console" : "My Visits & Bookings"}
                      </span>
                    </Link>
                  </DropdownMenu.Item>

                  <DropdownMenu.Item asChild>
                    <Link to="/profile" className={ITEM_CLASS}>
                      <UserRound className="h-4 w-4 text-[var(--rs-burgundy)]" />
                      <span>My Profile</span>
                    </Link>
                  </DropdownMenu.Item>

                  <DropdownMenu.Item asChild>
                    <Link
                      to={dashboardPath}
                      className={`${ITEM_CLASS} justify-between`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Bell className="h-4 w-4 text-[var(--rs-burgundy)]" />
                        <span>Notifications</span>
                      </span>
                      {unreadCount > 0 && (
                        <span className="rounded-full bg-[var(--rs-burgundy)] px-2 py-0.5 text-[10px] font-bold text-[var(--rs-warm-bg)] tabular-nums">
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                  </DropdownMenu.Item>
                </div>

                <DropdownMenu.Separator className="my-1 h-px bg-[var(--rs-cream-beige)]/60" />

                {/* Account & Role Shortcuts */}
                <div className="py-1">
                  <DropdownMenu.Item asChild>
                    <Link to="/forgot-password" className={ITEM_CLASS}>
                      <KeyRound className="h-4 w-4 text-[var(--rs-burgundy)]" />
                      <span>Account &amp; Security</span>
                    </Link>
                  </DropdownMenu.Item>

                  {isOwner && (
                    <>
                      <DropdownMenu.Item asChild>
                        <Link to="/owner/kyc" className={ITEM_CLASS}>
                          <FileCheck2 className="h-4 w-4 text-[var(--rs-burgundy)]" />
                          <span>KYC Verification</span>
                        </Link>
                      </DropdownMenu.Item>
                      <DropdownMenu.Item asChild>
                        <Link to="/owner/properties/new" className={ITEM_CLASS}>
                          <Building2 className="h-4 w-4 text-[var(--rs-burgundy)]" />
                          <span>Add Property</span>
                        </Link>
                      </DropdownMenu.Item>
                      <DropdownMenu.Item asChild>
                        <Link to="/terms" className={ITEM_CLASS}>
                          <ShieldCheck className="h-4 w-4 text-[var(--rs-burgundy)]" />
                          <span>Owner Terms</span>
                        </Link>
                      </DropdownMenu.Item>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="py-1">
                <DropdownMenu.Item asChild>
                  <Link to="/login" className={ITEM_CLASS}>
                    <LogIn className="h-4 w-4 text-[var(--rs-burgundy)]" />
                    <span>Log in</span>
                  </Link>
                </DropdownMenu.Item>

                <DropdownMenu.Item asChild>
                  <Link to="/register" className={ITEM_CLASS}>
                    <UserPlus className="h-4 w-4 text-[var(--rs-burgundy)]" />
                    <span>Create account</span>
                  </Link>
                </DropdownMenu.Item>
              </div>
            )}

            <DropdownMenu.Separator className="my-1 h-px bg-[var(--rs-cream-beige)]/60" />

            {/* Region & Help (shared across states) */}
            <div className="py-1">
              <div className="flex items-center justify-between px-3 py-2 text-xs text-[var(--rs-muted)]">
                <span className="inline-flex items-center gap-2.5 font-medium text-[var(--rs-ink)]">
                  <Globe className="h-4 w-4 text-[var(--rs-burgundy)]" />
                  Region &amp; Currency
                </span>
                <span className="font-semibold text-[var(--rs-muted)]">
                  India &middot; INR (₹)
                </span>
              </div>

              <DropdownMenu.Item asChild>
                <Link to="/contact" className={ITEM_CLASS}>
                  <LifeBuoy className="h-4 w-4 text-[var(--rs-burgundy)]" />
                  <span>Help &amp; Policies</span>
                </Link>
              </DropdownMenu.Item>
            </div>

            {!isOwner && (
              <>
                <DropdownMenu.Separator className="my-1 h-px bg-[var(--rs-cream-beige)]/60" />
                <DropdownMenu.Item asChild>
                  <Link
                    to="/register"
                    className="my-1 flex items-center gap-3 rounded-xl border border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] p-3 outline-none transition-colors hover:bg-[var(--rs-cream-beige)]/45 focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rs-cream-beige)] text-[var(--rs-burgundy)]">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[var(--rs-ink)]">
                        List your property
                      </p>
                      <p className="text-[11px] leading-snug text-[var(--rs-muted)]">
                        Reach verified tenants directly on RoomSplits.
                      </p>
                    </div>
                  </Link>
                </DropdownMenu.Item>
              </>
            )}

            {user && (
              <>
                <DropdownMenu.Separator className="my-1 h-px bg-[var(--rs-cream-beige)]/60" />
                <DropdownMenu.Item
                  onSelect={handleSignOut}
                  className="flex min-h-[42px] sm:min-h-[36px] cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-700 outline-none transition-colors hover:bg-red-50 focus-visible:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-600/40"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenu.Item>
              </>
            )}
          </motion.div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

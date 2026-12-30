import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { BRAND_CONFIG } from "../../config/brandConfig";
import api from "../../services/api";
import { getButtonClasses } from "../ui/Button";
import { APPLE_SPRING } from "../ui/motionConfig";
import ProfileMenu from "./ProfileMenu";

const CATEGORY_TABS = [
  { id: "all", label: "All", to: "/", category: "" },
  { id: "pg", label: "PG / Rooms", to: "/?category=PG", category: "PG" },
  {
    id: "hostel",
    label: "Hostels",
    to: "/?category=Hostel",
    category: "Hostel",
  },
];

export default function Navbar({
  brandName = BRAND_CONFIG.brandName,
  logoUrl = BRAND_CONFIG.logoUrl,
  logoAlt = BRAND_CONFIG.logoAlt,
  user = null,
}) {
  const [unreadCount, setUnreadCount] = useState(0);
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "";

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    let cancelled = false;
    api
      .get("/notifications/my")
      .then((res) => {
        if (!cancelled) {
          setUnreadCount(res.data?.data?.unreadCount || 0);
        }
      })
      .catch(() => {
        if (!cancelled) setUnreadCount(0);
      });

    return () => {
      cancelled = true;
    };
  }, [user, pathname]);

  const listPropertyPath =
    user?.role === "owner" ? "/owner/properties/new" : "/register";

  const isBrowsePage = pathname === "/";

  return (
    <header className="sticky top-0 z-30 w-full bg-[var(--rs-burgundy)] text-white shadow-sm">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-6 md:h-auto md:gap-4 md:px-8 md:py-3 lg:px-10">
        {/* Left: Brand Logo */}
        <Link
          to="/"
          className="flex min-w-0 items-center gap-1.5 rounded-lg py-0.5 pr-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-cream-beige)]"
        >
          {logoUrl ? (
            <>
              <img
                src={logoUrl}
                alt={logoAlt}
                className="h-7 w-auto shrink-0 object-contain sm:h-9"
              />
              <span className="truncate text-lg font-bold tracking-tight text-white sm:text-[22px]">
                {brandName}
              </span>
            </>
          ) : (
            <span className="truncate text-lg font-bold tracking-tight text-white sm:text-[22px]">
              {brandName}
            </span>
          )}
        </Link>

        {/* Center: Category Tabs with Sliding Underline */}
        <nav
          aria-label="Property categories"
          className="hidden items-center gap-6 md:flex"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = isBrowsePage && activeCategory === tab.category;
            return (
              <Link
                key={tab.id}
                to={tab.to}
                className={`relative rounded-md px-1 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-cream-beige)] ${
                  isActive
                    ? "font-semibold text-[var(--rs-cream-beige)]"
                    : "font-medium text-white/80 hover:text-white"
                }`}
              >
                {tab.label}
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-tab"
                    transition={APPLE_SPRING}
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[var(--rs-cream-beige)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: List Property (Desktop) + Circular Gear/Settings Menu */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to={listPropertyPath}
            className={getButtonClasses({
              variant: "ghost",
              size: "sm",
              pill: true,
              className:
                "hidden md:inline-flex text-white hover:bg-white/15 hover:text-white focus-visible:ring-[var(--rs-cream-beige)] focus-visible:ring-offset-[var(--rs-burgundy)]",
            })}
          >
            List your property
          </Link>

          <ProfileMenu unreadCount={unreadCount} />
        </div>
      </div>
    </header>
  );
}

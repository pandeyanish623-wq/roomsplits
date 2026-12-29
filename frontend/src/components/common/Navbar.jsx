import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { Building2, Compass, Home, Menu, X } from "lucide-react";
import { BRAND_CONFIG } from "../../config/brandConfig";
import api from "../../services/api";
import Button, { getButtonClasses } from "../ui/Button";
import { APPLE_SPRING } from "../ui/motionConfig";
import ProfileMenu from "./ProfileMenu";

const CATEGORY_TABS = [
  { id: "all", label: "All", to: "/", category: "", icon: Compass },
  { id: "pg", label: "PG / Rooms", to: "/?category=PG", category: "PG", icon: Home },
  {
    id: "hostel",
    label: "Hostels",
    to: "/?category=Hostel",
    category: "Hostel",
    icon: Building2,
  },
];

export default function Navbar({
  brandName = BRAND_CONFIG.brandName,
  logoUrl = BRAND_CONFIG.logoUrl,
  logoAlt = BRAND_CONFIG.logoAlt,
  user = null,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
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
    <header className="sticky top-0 z-30 bg-[var(--rs-burgundy)] text-white shadow-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-10">
        {/* Left: Brand Logo */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-1.5 rounded-lg py-0.5 pr-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-cream-beige)]"
        >
          {logoUrl ? (
            <>
              <img
                src={logoUrl}
                alt={logoAlt}
                className="h-8 w-auto shrink-0 object-contain sm:h-9"
              />
              <span className="text-xl font-bold tracking-tight text-white sm:text-[22px]">
                {brandName}
              </span>
            </>
          ) : (
            <span className="text-xl font-bold tracking-tight text-white sm:text-[22px]">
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

        {/* Right: List Property + Settings/Account Gear Menu + Mobile Category Drawer */}
        <div className="flex items-center gap-2">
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

          {/* Mobile Category & Navigation Drawer Toggle */}
          <Button
            variant="icon"
            size="sm"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="h-11 w-11 bg-[var(--rs-cream-beige)] text-[var(--rs-burgundy)] hover:bg-[#dfc39f] focus-visible:ring-[var(--rs-cream-beige)] focus-visible:ring-offset-[var(--rs-burgundy)] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile & Tablet Category Drawer */}
      {menuOpen && (
        <div className="px-3 pb-3 md:hidden">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[var(--rs-cream-beige)] p-2.5 shadow-md sm:grid-cols-4">
            {CATEGORY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = isBrowsePage && activeCategory === tab.category;
              return (
                <Link
                  key={tab.id}
                  to={tab.to}
                  onClick={() => setMenuOpen(false)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)] ${
                    isActive
                      ? "bg-[var(--rs-burgundy)] text-white shadow-xs"
                      : "text-[#4A2B29] hover:bg-[var(--rs-burgundy)]/10"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}

            <Link
              to={listPropertyPath}
              onClick={() => setMenuOpen(false)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)] ${
                pathname.startsWith("/owner/")
                  ? "bg-[var(--rs-burgundy)] text-white shadow-xs"
                  : "text-[#4A2B29] hover:bg-[var(--rs-burgundy)]/10"
              }`}
            >
              <Building2 className="h-4 w-4" />
              <span>List Property</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  CalendarCheck2,
  Compass,
  LayoutDashboard,
  PlusCircle,
  Search,
  UserRound,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const MotionLink = motion.create(Link);

const NAV_SPRING = {
  type: "spring",
  stiffness: 460,
  damping: 34,
  mass: 0.8,
};

function supportsFineHover() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches)
  );
}

export default function MobileBottomNav() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);
  const [hoveredKey, setHoveredKey] = useState(null);

  useEffect(() => {
    const handleState = (e) => {
      setSearchOverlayOpen(Boolean(e.detail?.open));
    };
    window.addEventListener("rs:mobile-search-state", handleState);
    return () => {
      window.removeEventListener("rs:mobile-search-state", handleState);
    };
  }, []);

  useEffect(() => {
    setHoveredKey(null);
    if (pathname !== "/") {
      setSearchOverlayOpen(false);
      return;
    }
    if (new URLSearchParams(search).get("openSearch") === "1") {
      setSearchOverlayOpen(true);
    }
  }, [pathname, search]);

  const closeMobileSearch = () => {
    setHoveredKey(null);
    setSearchOverlayOpen(false);
    window.dispatchEvent(new CustomEvent("rs:close-mobile-search"));
  };

  const handleOpenSearch = () => {
    setHoveredKey(null);
    if (pathname === "/") {
      if (searchOverlayOpen) {
        closeMobileSearch();
      } else {
        setSearchOverlayOpen(true);
        window.dispatchEvent(new CustomEvent("rs:open-mobile-search"));
      }
    } else {
      setSearchOverlayOpen(true);
      navigate("/?openSearch=1");
    }
  };

  const role = user?.role;
  const isExploreActive =
    !searchOverlayOpen &&
    (pathname === "/" || pathname.startsWith("/properties/"));

  let items;
  if (!user) {
    items = [
      {
        id: "explore",
        label: "Explore",
        icon: Compass,
        to: "/",
        active: isExploreActive,
      },
      {
        id: "search",
        label: "Search",
        icon: Search,
        onClick: handleOpenSearch,
        active: searchOverlayOpen,
      },
      {
        id: "list",
        label: "List Stay",
        icon: PlusCircle,
        to: "/register",
        active: !searchOverlayOpen && pathname === "/register",
      },
      {
        id: "login",
        label: "Log in",
        icon: UserRound,
        to: "/login",
        active:
          !searchOverlayOpen &&
          (pathname === "/login" ||
            pathname === "/verify-email" ||
            pathname === "/forgot-password" ||
            pathname === "/reset-password"),
      },
    ];
  } else if (role === "owner") {
    items = [
      {
        id: "explore",
        label: "Explore",
        icon: Compass,
        to: "/",
        active: isExploreActive,
      },
      {
        id: "search",
        label: "Search",
        icon: Search,
        onClick: handleOpenSearch,
        active: searchOverlayOpen,
      },
      {
        id: "dashboard",
        label: "Dashboard",
        icon: LayoutDashboard,
        to: "/owner/dashboard",
        active:
          !searchOverlayOpen &&
          (pathname === "/owner/dashboard" || pathname === "/owner/kyc"),
      },
      {
        id: "add",
        label: "Add",
        icon: PlusCircle,
        to: "/owner/properties/new",
        active: !searchOverlayOpen && pathname === "/owner/properties/new",
      },
      {
        id: "profile",
        label: "Profile",
        icon: UserRound,
        to: "/profile",
        active: !searchOverlayOpen && pathname === "/profile",
      },
    ];
  } else if (role === "admin") {
    items = [
      {
        id: "explore",
        label: "Explore",
        icon: Compass,
        to: "/",
        active: isExploreActive,
      },
      {
        id: "search",
        label: "Search",
        icon: Search,
        onClick: handleOpenSearch,
        active: searchOverlayOpen,
      },
      {
        id: "console",
        label: "Console",
        icon: LayoutDashboard,
        to: "/admin/dashboard",
        active: !searchOverlayOpen && pathname === "/admin/dashboard",
      },
      {
        id: "profile",
        label: "Profile",
        icon: UserRound,
        to: "/profile",
        active: !searchOverlayOpen && pathname === "/profile",
      },
    ];
  } else {
    items = [
      {
        id: "explore",
        label: "Explore",
        icon: Compass,
        to: "/",
        active: isExploreActive,
      },
      {
        id: "search",
        label: "Search",
        icon: Search,
        onClick: handleOpenSearch,
        active: searchOverlayOpen,
      },
      {
        id: "visits",
        label: "My Visits",
        icon: CalendarCheck2,
        to: "/tenant/dashboard",
        active: !searchOverlayOpen && pathname === "/tenant/dashboard",
      },
      {
        id: "profile",
        label: "Profile",
        icon: UserRound,
        to: "/profile",
        active: !searchOverlayOpen && pathname === "/profile",
      },
    ];
  }

  const activeKey = items.find((item) => item.active)?.id || null;
  const pillTargetKey = hoveredKey || activeKey;

  return (
    <nav
      aria-label="Mobile navigation"
      onPointerLeave={() => setHoveredKey(null)}
      className="fixed inset-x-0 bottom-0 z-[70] h-[calc(64px+env(safe-area-inset-bottom))] border-t border-[var(--rs-cream-beige)] bg-[#FFFDF9] px-2 pt-2 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(43,29,27,0.06)] md:hidden"
    >
      <div className="mx-auto flex h-full max-w-md items-center justify-around gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.active;
          const isPillTarget = pillTargetKey === item.id;
          const isHoveredOnly = hoveredKey === item.id && !isActive;

          const baseClass = `relative flex min-h-[46px] min-w-[56px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-[11px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${
            isActive
              ? "font-semibold text-[var(--rs-burgundy)]"
              : isHoveredOnly
              ? "font-medium text-[var(--rs-ink)]"
              : "font-medium text-[var(--rs-muted)]"
          }`;

          const content = (
            <>
              {isPillTarget && (
                <motion.span
                  layoutId={prefersReducedMotion ? undefined : "rs-mobile-nav-pill"}
                  transition={NAV_SPRING}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-[var(--rs-burgundy)]/10"
                />
              )}
              {isActive && (
                <motion.span
                  layoutId={prefersReducedMotion ? undefined : "rs-mobile-nav-bar"}
                  transition={NAV_SPRING}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 h-[2.5px] w-7 rounded-full bg-[var(--rs-burgundy)]"
                />
              )}
              <motion.span
                animate={
                  isHoveredOnly && !prefersReducedMotion
                    ? { y: -1, scale: 1.06 }
                    : { y: 0, scale: 1 }
                }
                transition={{ duration: 0.16 }}
                className="relative z-10"
              >
                <Icon
                  className="h-5 w-5 shrink-0"
                  strokeWidth={isActive ? 2.3 : 1.75}
                />
              </motion.span>
              <span className="relative z-10 truncate">{item.label}</span>
            </>
          );

          const commonMotionProps = {
            whileTap: prefersReducedMotion ? undefined : { scale: 0.9 },
            transition: NAV_SPRING,
            onPointerEnter: (e) => {
              if (e.pointerType === "mouse" && supportsFineHover()) {
                setHoveredKey(item.id);
              }
            },
            onPointerLeave: () => {
              setHoveredKey((cur) => (cur === item.id ? null : cur));
            },
          };

          if (item.onClick) {
            return (
              <motion.button
                key={item.id}
                type="button"
                aria-expanded={item.id === "search" ? searchOverlayOpen : undefined}
                onClick={item.onClick}
                className={baseClass}
                {...commonMotionProps}
              >
                {content}
              </motion.button>
            );
          }

          return (
            <MotionLink
              key={item.id}
              to={item.to}
              aria-current={isActive ? "page" : undefined}
              onClick={closeMobileSearch}
              className={baseClass}
              {...commonMotionProps}
            >
              {content}
            </MotionLink>
          );
        })}
      </div>
    </nav>
  );
}

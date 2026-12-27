import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Building2,
  Compass,
  LogOut,
  Menu,
  User as UserIcon,
  UserPlus,
  X,
} from "lucide-react";
import { BRAND_CONFIG } from "../../config/brandConfig";

export default function Navbar({
  brandName = BRAND_CONFIG.brandName,
  logoUrl = BRAND_CONFIG.logoUrl,
  logoAlt = BRAND_CONFIG.logoAlt,
  links = BRAND_CONFIG.publicLinks,
  user = null,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  const dashboardPath =
    user?.role === "owner"
      ? "/owner/dashboard"
      : user?.role === "admin"
      ? "/admin/dashboard"
      : "/tenant/dashboard";

  const getLinkIcon = (to) => {
    if (to === "/") return Compass;
    return Building2;
  };

  return (
    <header className="sticky top-0 z-30 bg-[#590907] text-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="-ml-1.5 flex shrink-0 items-center gap-0.5">
          {logoUrl ? (
            <>
              <img
                src={logoUrl}
                alt={logoAlt}
                className="h-9 w-auto object-contain"
              />
              <span className="text-xl font-bold tracking-tight text-white">
                {brandName}
              </span>
            </>
          ) : (
            <span className="text-xl font-bold tracking-tight text-white">
              {brandName}
            </span>
          )}
        </Link>

        {/* Desktop Center Pill Navigation */}
        <nav className="hidden items-center gap-1 rounded-full border border-white/15 bg-[#420605]/80 p-1 md:flex">
          {links.map((item) => {
            const isActive =
              item.to === "/"
                ? pathname === "/" || pathname.startsWith("/properties/")
                : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-full px-4 py-1.5 text-xs transition ${
                  isActive
                    ? "bg-[#E8D2B5] font-semibold text-[#590907] shadow-xs"
                    : "font-medium text-white/90 hover:text-[#E8D2B5]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
              >
                <UserIcon className="h-3.5 w-3.5" />
                <span>{user.fullName.split(" ")[0]}</span>
              </Link>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E8D2B5] px-4 py-1.5 text-xs font-semibold text-[#590907] transition hover:bg-[#dfc39f]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-1.5 text-xs font-medium text-white/90 transition hover:text-[#E8D2B5]"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#E8D2B5] px-4 py-1.5 text-xs font-semibold text-[#590907] transition hover:bg-[#dfc39f]"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Triple-Line Menu Toggle */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8D2B5] text-[#590907] shadow-xs transition hover:bg-[#dfc39f] md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile & Tablet Triple-Line Drawer (Warm Cream Pill Bar) */}
      {menuOpen && (
        <div className="px-3 pb-3 md:hidden">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#E8D2B5] p-2.5 shadow-md sm:grid-cols-4">
            {links.map((item) => {
              const Icon = getLinkIcon(item.to);
              const isActive =
                item.to === "/"
                  ? pathname === "/" || pathname.startsWith("/properties/")
                  : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    isActive
                      ? "bg-[#590907] text-white shadow-xs"
                      : "text-[#4A2B29] hover:bg-[#590907]/10"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMenuOpen(false)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    pathname.startsWith(dashboardPath)
                      ? "bg-[#590907] text-white shadow-xs"
                      : "text-[#4A2B29] hover:bg-[#590907]/10"
                  }`}
                >
                  <UserIcon className="h-4 w-4" />
                  <span>{user.fullName.split(" ")[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout?.();
                  }}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#590907] transition hover:bg-[#590907]/10"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    pathname === "/login"
                      ? "bg-[#590907] text-white shadow-xs"
                      : "text-[#4A2B29] hover:bg-[#590907]/10"
                  }`}
                >
                  <UserIcon className="h-4 w-4" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    pathname === "/register"
                      ? "bg-[#590907] text-white shadow-xs"
                      : "text-[#4A2B29] hover:bg-[#590907]/10"
                  }`}
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Register</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

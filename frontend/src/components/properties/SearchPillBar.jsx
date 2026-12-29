import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import Button from "../ui/Button";
import { AppleLoadingText } from "../ui/AppleText";
import { APPLE_EASE, APPLE_SPRING } from "../ui/motionConfig";
import WherePopover from "./WherePopover";
import WhenCalendarPopover from "./WhenCalendarPopover";
import WhoPopover from "./WhoPopover";

const FLEX_SHORT = {
  "Exact date": "",
  "± 3 days": "±3d",
  "± 7 days": "±7d",
  "± 14 days": "±14d",
  "Within 1 month": "≤1m",
};

function formatWhenLabel(whenState) {
  if (!whenState) return "";
  if (whenState.mode === "flexible") {
    const parts = [whenState.flexWindow, whenState.flexDuration].filter(Boolean);
    return parts.join(" · ");
  }
  if (!whenState.date) {
    return whenState.flexibility && whenState.flexibility !== "Exact date"
      ? whenState.flexibility
      : "";
  }
  const [y, m, d] = whenState.date.split("-").map(Number);
  const formatted = new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
  const shortFlex = FLEX_SHORT[whenState.flexibility] || "";
  return shortFlex ? `${formatted} · ${shortFlex}` : formatted;
}

export function getWhoSummary(bedsNeeded, filters) {
  const parts = [];
  if (bedsNeeded > 0) {
    parts.push(`${bedsNeeded} ${bedsNeeded === 1 ? "bed" : "beds"}`);
  }
  if (filters.roomType) parts.push(filters.roomType);
  if (filters.occupancyCategory) parts.push(filters.occupancyCategory);
  if (filters.foodAvailable) parts.push("Meals");
  return parts.join(" · ");
}

export default function SearchPillBar({
  filters,
  onFiltersChange,
  whenState,
  onWhenStateChange,
  bedsNeeded,
  onBedsNeededChange,
  onClearWho,
  onUseMyLocation,
  onSubmit,
  loading = false,
}) {
  const [activeSegment, setActiveSegment] = useState(null);
  const [pinned, setPinned] = useState(false);

  const containerRef = useRef(null);
  const whereInputRef = useRef(null);
  const whenButtonRef = useRef(null);
  const whoButtonRef = useRef(null);
  const closeTimerRef = useRef(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const supportsHover = () =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches;

  const closePopover = (restoreSegmentFocus = false) => {
    clearCloseTimer();
    const prev = activeSegment;
    setActiveSegment(null);
    setPinned(false);
    if (restoreSegmentFocus) {
      if (prev === "where") whereInputRef.current?.focus();
      else if (prev === "when") whenButtonRef.current?.focus();
      else if (prev === "who") whoButtonRef.current?.focus();
    }
  };

  useEffect(() => {
    if (!activeSegment) return;

    const handleMouseDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        clearCloseTimer();
        setActiveSegment(null);
        setPinned(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePopover(true);
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeSegment]);

  useEffect(() => () => clearCloseTimer(), []);

  const handleSegmentHover = (seg) => {
    if (!supportsHover()) return;
    clearCloseTimer();
    if (!pinned) {
      setActiveSegment(seg);
    }
  };

  const handleSegmentActivate = (seg, toggleOnMobile = false) => {
    clearCloseTimer();
    if (toggleOnMobile && pinned && activeSegment === seg) {
      setActiveSegment(null);
      setPinned(false);
      return;
    }
    setActiveSegment(seg);
    setPinned(true);
  };

  const handleContainerMouseEnter = () => {
    clearCloseTimer();
  };

  const handleContainerMouseLeave = () => {
    if (!supportsHover() || pinned) return;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setActiveSegment(null);
    }, 160);
  };

  const handleSelectLocation = (locationQuery) => {
    onFiltersChange({ ...filters, search: locationQuery });
    setActiveSegment("when");
    setPinned(true);
    whenButtonRef.current?.focus();
  };

  const handleNearbyClick = () => {
    closePopover(false);
    onUseMyLocation?.();
  };

  const handleFormSubmit = (e) => {
    closePopover(false);
    onSubmit(e);
  };

  const whenLabel = formatWhenLabel(whenState);
  const whoSummary = getWhoSummary(bedsNeeded, filters);

  const isWhereOrWhenActive =
    activeSegment === "where" || activeSegment === "when";
  const isWhenOrWhoActive =
    activeSegment === "when" || activeSegment === "who";

  const popoverAlignment =
    activeSegment === "where"
      ? "left-0"
      : activeSegment === "when"
      ? "left-0 md:left-1/2 md:-translate-x-1/2"
      : "left-0 sm:left-auto sm:right-0";

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleContainerMouseEnter}
      onMouseLeave={handleContainerMouseLeave}
      className="relative z-40"
    >
      <form
        onSubmit={handleFormSubmit}
        className="flex flex-col gap-2 rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-2 shadow-[0_8px_28px_rgba(89,9,7,0.08)] sm:flex-row sm:items-center sm:gap-0 sm:rounded-full sm:p-1.5"
      >
        {/* Where (wired to `search` query param) */}
        <div
          onMouseEnter={() => handleSegmentHover("where")}
          onClick={() => {
            handleSegmentActivate("where");
            whereInputRef.current?.focus();
          }}
          className="relative flex-1 rounded-2xl px-4 py-2 sm:rounded-full cursor-pointer"
        >
          {activeSegment === "where" && (
            <motion.div
              layoutId="search-pill-active"
              transition={APPLE_SPRING}
              className="absolute inset-0 rounded-2xl bg-[var(--rs-warm-bg)] shadow-xs ring-1 ring-[var(--rs-cream-beige)]/80 sm:rounded-full"
            />
          )}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="search-where"
                className="block text-[10px] font-bold uppercase tracking-wider text-[var(--rs-ink)]"
              >
                Where
              </label>
              <input
                ref={whereInputRef}
                id="search-where"
                type="text"
                value={filters.search}
                onChange={(e) => {
                  onFiltersChange({ ...filters, search: e.target.value });
                  setActiveSegment("where");
                  setPinned(true);
                }}
                placeholder="Search city or area"
                autoComplete="off"
                className="w-full rounded-md bg-transparent text-sm text-[var(--rs-ink)] placeholder:text-[var(--rs-muted)]/75 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
              />
            </div>
            {filters.search && (
              <button
                type="button"
                aria-label="Clear search location"
                onClick={(e) => {
                  e.stopPropagation();
                  onFiltersChange({ ...filters, search: "" });
                  whereInputRef.current?.focus();
                }}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--rs-cream-beige)]/60 text-[var(--rs-ink)] hover:bg-[var(--rs-cream-beige)] cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Divider 1 */}
        <div
          className={`hidden h-7 w-px transition-opacity duration-200 sm:block ${
            isWhereOrWhenActive
              ? "bg-[var(--rs-cream-beige)]/25"
              : "bg-[var(--rs-cream-beige)]"
          }`}
        />

        {/* When (UI-only move-in date / flexibility) */}
        <div
          onMouseEnter={() => handleSegmentHover("when")}
          className="relative rounded-2xl sm:w-40 sm:rounded-full"
        >
          {activeSegment === "when" && (
            <motion.div
              layoutId="search-pill-active"
              transition={APPLE_SPRING}
              className="absolute inset-0 rounded-2xl bg-[var(--rs-warm-bg)] shadow-xs ring-1 ring-[var(--rs-cream-beige)]/80 sm:rounded-full"
            />
          )}
          <button
            ref={whenButtonRef}
            type="button"
            aria-expanded={activeSegment === "when"}
            onClick={() => handleSegmentActivate("when", true)}
            className="relative z-10 w-full rounded-2xl px-4 py-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 sm:rounded-full cursor-pointer"
          >
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--rs-ink)]">
              When
            </span>
            <span
              className={`block truncate text-xs ${
                whenLabel
                  ? "font-semibold text-[var(--rs-ink)]"
                  : "font-normal text-[var(--rs-muted)]/80"
              }`}
            >
              {whenLabel || "Move-in date"}
            </span>
          </button>
        </div>

        {/* Divider 2 */}
        <div
          className={`hidden h-7 w-px transition-opacity duration-200 sm:block ${
            isWhenOrWhoActive
              ? "bg-[var(--rs-cream-beige)]/25"
              : "bg-[var(--rs-cream-beige)]"
          }`}
        />

        {/* Who (wired to roomType, occupancyCategory, foodAvailable, availableOnly) */}
        <div
          onMouseEnter={() => handleSegmentHover("who")}
          className="relative rounded-2xl sm:w-44 sm:rounded-full"
        >
          {activeSegment === "who" && (
            <motion.div
              layoutId="search-pill-active"
              transition={APPLE_SPRING}
              className="absolute inset-0 rounded-2xl bg-[var(--rs-warm-bg)] shadow-xs ring-1 ring-[var(--rs-cream-beige)]/80 sm:rounded-full"
            />
          )}
          <button
            ref={whoButtonRef}
            type="button"
            aria-expanded={activeSegment === "who"}
            onClick={() => handleSegmentActivate("who", true)}
            className="relative z-10 w-full rounded-2xl px-4 py-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 sm:rounded-full cursor-pointer"
          >
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--rs-ink)]">
              Who
            </span>
            <span
              className={`block truncate text-xs ${
                whoSummary
                  ? "font-semibold text-[var(--rs-ink)]"
                  : "font-normal text-[var(--rs-muted)]/80"
              }`}
            >
              {whoSummary || "Room & residents"}
            </span>
          </button>
        </div>

        {/* Search Action */}
        <div className="flex items-center justify-end gap-2 pt-1 sm:pl-1.5 sm:pt-0">
          {loading && (
            <AppleLoadingText className="px-2 text-xs font-medium">
              Searching...
            </AppleLoadingText>
          )}
          <Button
            type="submit"
            variant="primary"
            size="md"
            pill
            aria-label="Search stays"
            className="h-11 w-11 px-0 sm:w-auto sm:px-5"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Search</span>
          </Button>
        </div>
      </form>

      {/* Active Popover */}
      <AnimatePresence>
        {activeSegment && (
          <motion.div
            key={activeSegment}
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: APPLE_EASE }}
            className={`absolute top-full z-50 mt-3 w-full sm:w-auto ${popoverAlignment}`}
          >
            {activeSegment === "where" && (
              <WherePopover
                searchQuery={filters.search}
                onSelectLocation={handleSelectLocation}
                onUseMyLocation={handleNearbyClick}
              />
            )}
            {activeSegment === "when" && (
              <WhenCalendarPopover
                whenState={whenState}
                onChange={onWhenStateChange}
              />
            )}
            {activeSegment === "who" && (
              <WhoPopover
                bedsNeeded={bedsNeeded}
                onBedsNeededChange={onBedsNeededChange}
                filters={filters}
                onFiltersChange={onFiltersChange}
                onClear={onClearWho}
                summaryLabel={whoSummary}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

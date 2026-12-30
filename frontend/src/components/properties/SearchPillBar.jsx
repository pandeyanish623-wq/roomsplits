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

export function formatWhenLabel(whenState) {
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

    const handleFocusIn = (e) => {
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
    document.addEventListener("focusin", handleFocusIn);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("focusin", handleFocusIn);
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
        className="flex flex-col gap-2 rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-2 shadow-[0_8px_28px_rgba(89,9,7,0.08)] sm:flex-row sm:items-center sm:gap-0 sm:rounded-full sm:p-2"
      >
        {/* Where (wired to `search` query param) */}
        <div
          onMouseEnter={() => handleSegmentHover("where")}
          onClick={() => {
            handleSegmentActivate("where");
            whereInputRef.current?.focus();
          }}
          className="relative min-w-0 sm:flex-[1.15] rounded-2xl px-5 py-2.5 sm:rounded-full sm:px-6 lg:px-7 sm:py-3 cursor-pointer"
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
                className="block text-[13px] font-semibold tracking-normal leading-tight text-[var(--rs-ink)]"
              >
                Where
              </label>
              <input
                ref={whereInputRef}
                id="search-where"
                type="text"
                maxLength={100}
                value={filters.search}
                onChange={(e) => {
                  onFiltersChange({ ...filters, search: e.target.value });
                  setActiveSegment("where");
                  setPinned(true);
                }}
                placeholder="Search city or area"
                autoComplete="off"
                className="mt-0.5 w-full truncate rounded-md bg-transparent text-[14.5px] sm:text-[15px] font-medium text-[var(--rs-ink)] placeholder:font-normal placeholder:text-[var(--rs-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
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
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--rs-cream-beige)]/60 text-[var(--rs-ink)] hover:bg-[var(--rs-cream-beige)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Divider 1 */}
        <div
          className={`hidden h-8 w-px shrink-0 transition-opacity duration-200 sm:block ${
            isWhereOrWhenActive
              ? "bg-[var(--rs-cream-beige)] opacity-25"
              : "bg-[var(--rs-cream-beige)] opacity-100"
          }`}
        />

        {/* When (UI-only move-in date / flexibility) */}
        <div
          onMouseEnter={() => handleSegmentHover("when")}
          className="relative min-w-0 sm:flex-1 rounded-2xl sm:rounded-full"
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
            className="relative z-10 w-full rounded-2xl px-5 py-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 sm:rounded-full sm:px-6 lg:px-7 sm:py-3 cursor-pointer"
          >
            <span className="block text-[13px] font-semibold tracking-normal leading-tight text-[var(--rs-ink)]">
              When
            </span>
            <span
              className={`mt-0.5 block truncate text-[14.5px] sm:text-[15px] ${
                whenLabel
                  ? "font-medium text-[var(--rs-ink)]"
                  : "font-normal text-[var(--rs-muted)]/80"
              }`}
            >
              {whenLabel || "Move-in date"}
            </span>
          </button>
        </div>

        {/* Divider 2 */}
        <div
          className={`hidden h-8 w-px shrink-0 transition-opacity duration-200 sm:block ${
            isWhenOrWhoActive
              ? "bg-[var(--rs-cream-beige)] opacity-25"
              : "bg-[var(--rs-cream-beige)] opacity-100"
          }`}
        />

        {/* Who (wired to roomType, occupancyCategory, foodAvailable, availableOnly) */}
        <div
          onMouseEnter={() => handleSegmentHover("who")}
          className="relative min-w-0 sm:flex-1 rounded-2xl sm:rounded-full"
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
            className="relative z-10 w-full rounded-2xl px-5 py-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 sm:rounded-full sm:px-6 lg:px-7 sm:py-3 cursor-pointer"
          >
            <span className="block text-[13px] font-semibold tracking-normal leading-tight text-[var(--rs-ink)]">
              Who
            </span>
            <span
              className={`mt-0.5 block truncate text-[14.5px] sm:text-[15px] ${
                whoSummary
                  ? "font-medium text-[var(--rs-ink)]"
                  : "font-normal text-[var(--rs-muted)]/80"
              }`}
            >
              {whoSummary || "Room & residents"}
            </span>
          </button>
        </div>

        {/* Search Action */}
        <div className="flex shrink-0 flex-col items-stretch justify-end gap-2 pt-1 sm:flex-row sm:items-center sm:pl-2 sm:pt-0">
          {loading && (
            <AppleLoadingText className="px-2 text-center text-xs font-medium">
              Searching...
            </AppleLoadingText>
          )}
          <Button
            type="submit"
            variant="primary"
            size="md"
            pill
            aria-label="Search stays"
            className="h-12 w-full px-5 sm:h-12 sm:w-auto sm:px-5"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span>Search</span>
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

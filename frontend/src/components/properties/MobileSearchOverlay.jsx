import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Building2,
  Home,
  LayoutGrid,
  MapPin,
  Navigation,
  Search,
  X,
} from "lucide-react";
import Button from "../ui/Button";
import { APPLE_EASE, APPLE_SPRING } from "../ui/motionConfig";
import { SEED_LOCATIONS } from "./WherePopover";
import WhenCalendarPopover from "./WhenCalendarPopover";
import WhoPopover from "./WhoPopover";
import { formatWhenLabel, getWhoSummary } from "./SearchPillBar";

const CATEGORY_TABS = [
  { id: "all", label: "All", value: "", icon: LayoutGrid },
  { id: "pg", label: "PG / Rooms", value: "PG", icon: Home },
  { id: "hostel", label: "Hostels", value: "Hostel", icon: Building2 },
];

export default function MobileSearchOverlay({
  isOpen,
  onClose,
  triggerRef,
  filters,
  onFiltersChange,
  onCategoryChange,
  whenState,
  onWhenStateChange,
  bedsNeeded,
  onBedsNeededChange,
  onClearWho,
  onUseMyLocation,
  onResetAll,
  onSearchSubmit,
}) {
  const [expandedStep, setExpandedStep] = useState("where");
  const overlayRef = useRef(null);
  const whereInputRef = useRef(null);
  const whenStepRef = useRef(null);
  const whoStepRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const wasOpenRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        requestAnimationFrame(() => {
          if (
            triggerRef?.current &&
            triggerRef.current.isConnected &&
            typeof triggerRef.current.focus === "function"
          ) {
            triggerRef.current.focus({ preventScroll: true });
          }
        });
      }
      return undefined;
    }

    wasOpenRef.current = true;
    setExpandedStep("where");

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const rafId = requestAnimationFrame(() => {
      whereInputRef.current?.focus({ preventScroll: true });
    });

    const desktopQuery = window.matchMedia?.("(min-width: 768px)");
    const handleBreakpointChange = (e) => {
      if (e.matches) {
        onCloseRef.current?.();
      }
    };
    desktopQuery?.addEventListener?.("change", handleBreakpointChange);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (e.key === "Tab" && overlayRef.current) {
        const focusable = Array.from(
          overlayRef.current.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.getClientRects().length > 0);
        if (focusable.length === 0) {
          e.preventDefault();
          overlayRef.current.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (e.shiftKey) {
          if (
            active === first ||
            active === overlayRef.current ||
            !overlayRef.current.contains(active)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !overlayRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      desktopQuery?.removeEventListener?.("change", handleBreakpointChange);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const trimmedSearch = filters.search.trim();
  const normalizedSearch = trimmedSearch.toLowerCase();
  const filteredLocations = normalizedSearch
    ? SEED_LOCATIONS.filter(
        (loc) =>
          loc.title.toLowerCase().includes(normalizedSearch) ||
          loc.subtitle.toLowerCase().includes(normalizedSearch) ||
          loc.query.toLowerCase().includes(normalizedSearch)
      )
    : SEED_LOCATIONS;

  const whenLabel = formatWhenLabel(whenState);
  const whoSummary = getWhoSummary(bedsNeeded, filters);

  const openStep = (step) => {
    setExpandedStep(step);
    requestAnimationFrame(() => {
      if (step === "where") {
        whereInputRef.current?.focus({ preventScroll: true });
      } else if (step === "when") {
        whenStepRef.current?.focus({ preventScroll: true });
      } else if (step === "who") {
        whoStepRef.current?.focus({ preventScroll: true });
      }
    });
  };

  const handleSelectLocation = (locationQuery) => {
    onFiltersChange({ ...filters, search: locationQuery });
    openStep("when");
  };

  const handleNearby = () => {
    onUseMyLocation?.();
    onClose();
  };

  const handleSearch = (e) => {
    e?.preventDefault?.();
    onSearchSubmit(e || { preventDefault: () => {} });
    onClose();
  };

  const cardMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.18, ease: APPLE_EASE },
      };

  const overlayContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={overlayRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Search properties"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
          transition={{ duration: 0.2, ease: APPLE_EASE }}
          className="fixed inset-x-0 top-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-[60] flex flex-col bg-[var(--rs-warm-bg)] md:hidden focus:outline-none"
        >
          {/* Top Bar: Centered Category Tabs + Close Button */}
          <div className="relative flex items-center justify-center px-4 pt-4 pb-3">
            <div
              role="group"
              aria-label="Property types"
              className="flex items-center gap-5"
            >
              {CATEGORY_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = (filters.category || "") === tab.value;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onCategoryChange(tab.value)}
                    className={`relative flex min-h-[44px] items-center gap-1.5 px-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${
                      active
                        ? "text-[var(--rs-burgundy)]"
                        : "text-[var(--rs-muted)] hover:text-[var(--rs-ink)]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                    {active && (
                      <motion.span
                        layoutId="mobile-search-category"
                        transition={APPLE_SPRING}
                        className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[var(--rs-burgundy)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="absolute right-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rs-cream-beige)] bg-white text-[var(--rs-ink)] shadow-xs active:scale-[0.92] transition-transform hover:bg-[var(--rs-cream-beige)]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Accordion Body (Only ONE card expanded at a time) */}
          <form
            onSubmit={handleSearch}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 pt-2 space-y-3">
              {/* Step 1: Where? */}
              {expandedStep === "where" ? (
                <motion.section
                  key="step-where"
                  {...cardMotion}
                  className="rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-5 shadow-md space-y-4"
                >
                  <h2 className="text-xl font-bold text-[var(--rs-ink)]">
                    Where?
                  </h2>

                  <div className="relative flex items-center rounded-2xl border border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] px-3.5 focus-within:border-[var(--rs-burgundy)] focus-within:ring-2 focus-within:ring-[var(--rs-burgundy)]/25">
                    <Search className="h-4 w-4 shrink-0 text-[var(--rs-burgundy)]" />
                    <input
                      ref={whereInputRef}
                      id="mobile-search-where"
                      type="text"
                      maxLength={100}
                      aria-label="Search city or area"
                      value={filters.search}
                      onChange={(e) =>
                        onFiltersChange({ ...filters, search: e.target.value })
                      }
                      placeholder="Search city or area"
                      autoComplete="off"
                      className="h-12 w-full bg-transparent px-3 text-sm font-medium text-[var(--rs-ink)] placeholder:font-normal placeholder:text-[var(--rs-muted)] focus:outline-none"
                    />
                    {filters.search && (
                      <button
                        type="button"
                        aria-label="Clear destination"
                        onClick={() => {
                          onFiltersChange({ ...filters, search: "" });
                          whereInputRef.current?.focus();
                        }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--rs-cream-beige)]/60 text-[var(--rs-ink)] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="px-1 pb-1 text-xs font-semibold text-[var(--rs-muted)]">
                      Suggested destinations
                    </p>
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={handleNearby}
                        className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-[var(--rs-warm-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--rs-cream-beige)]/70 text-[var(--rs-burgundy)]">
                          <Navigation className="h-5 w-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[var(--rs-ink)]">
                            Nearby
                          </span>
                          <span className="block truncate text-xs text-[var(--rs-muted)]">
                            Use your current location
                          </span>
                        </span>
                      </button>

                      {trimmedSearch && (
                        <button
                          type="button"
                          onClick={() => handleSelectLocation(trimmedSearch)}
                          className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-[var(--rs-warm-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                        >
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)]">
                            <MapPin className="h-5 w-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-[var(--rs-ink)]">
                              Search &ldquo;{trimmedSearch}&rdquo;
                            </span>
                            <span className="block text-xs text-[var(--rs-muted)]">
                              Continue to move-in dates
                            </span>
                          </span>
                        </button>
                      )}

                      {filteredLocations.map((loc) => {
                        const Icon = loc.icon;
                        return (
                          <button
                            key={loc.query}
                            type="button"
                            onClick={() => handleSelectLocation(loc.query)}
                            className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-[var(--rs-warm-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                          >
                            <span
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${loc.tint}`}
                            >
                              <Icon className="h-5 w-5" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold text-[var(--rs-ink)]">
                                {loc.title}
                              </span>
                              <span className="block truncate text-xs text-[var(--rs-muted)]">
                                {loc.subtitle}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.section>
              ) : (
                <button
                  type="button"
                  onClick={() => openStep("where")}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-[var(--rs-cream-beige)] bg-white px-5 py-4 text-left shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[var(--rs-muted)]">
                    Where
                  </span>
                  <span className="truncate text-sm font-semibold text-[var(--rs-ink)]">
                    {trimmedSearch || "I'm flexible"}
                  </span>
                </button>
              )}

              {/* Step 2: When? */}
              {expandedStep === "when" ? (
                <motion.section
                  ref={whenStepRef}
                  tabIndex={-1}
                  key="step-when"
                  {...cardMotion}
                  className="rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-4 shadow-md space-y-3 focus:outline-none"
                >
                  <h2 className="px-1 text-lg font-bold text-[var(--rs-ink)]">
                    When&apos;s your move-in?
                  </h2>
                  <WhenCalendarPopover
                    variant="mobile"
                    whenState={whenState}
                    onChange={onWhenStateChange}
                  />
                </motion.section>
              ) : (
                <button
                  type="button"
                  onClick={() => openStep("when")}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-[var(--rs-cream-beige)] bg-white px-5 py-4 text-left shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[var(--rs-muted)]">
                    When
                  </span>
                  <span className="truncate text-sm font-semibold text-[var(--rs-ink)]">
                    {whenLabel || "Add move-in date"}
                  </span>
                </button>
              )}

              {/* Step 3: Who? */}
              {expandedStep === "who" ? (
                <motion.section
                  ref={whoStepRef}
                  tabIndex={-1}
                  key="step-who"
                  {...cardMotion}
                  className="rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-5 shadow-md space-y-3 focus:outline-none"
                >
                  <h2 className="text-lg font-bold text-[var(--rs-ink)]">
                    Room &amp; residents
                  </h2>
                  <WhoPopover
                    embedded
                    bedsNeeded={bedsNeeded}
                    onBedsNeededChange={onBedsNeededChange}
                    filters={filters}
                    onFiltersChange={onFiltersChange}
                    onClear={onClearWho}
                    summaryLabel={whoSummary}
                  />
                </motion.section>
              ) : (
                <button
                  type="button"
                  onClick={() => openStep("who")}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-[var(--rs-cream-beige)] bg-white px-5 py-4 text-left shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[var(--rs-muted)]">
                    Who
                  </span>
                  <span className="truncate text-sm font-semibold text-[var(--rs-ink)]">
                    {whoSummary || "Room & residents"}
                  </span>
                </button>
              )}
            </div>

            {/* Sticky Bottom Footer Bar */}
            <div className="shrink-0 border-t border-[var(--rs-cream-beige)] bg-white/95 backdrop-blur-sm px-5 py-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onResetAll}
                className="min-h-[44px] rounded-lg px-2 text-sm font-semibold text-[var(--rs-ink)] underline underline-offset-4 hover:text-[var(--rs-burgundy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
              >
                Clear all
              </button>

              <Button
                type="submit"
                variant="primary"
                size="md"
                pill
                className="h-12 px-6"
              >
                <Search className="h-4 w-4 shrink-0" />
                <span>Search</span>
              </Button>
            </div>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === "undefined") return null;
  return createPortal(overlayContent, document.body);
}

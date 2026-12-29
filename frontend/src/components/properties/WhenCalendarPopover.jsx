import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { APPLE_SPRING } from "../ui/motionConfig";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

const QUICK_FLEX_CHIPS = [
  "Exact date",
  "± 3 days",
  "± 7 days",
  "± 14 days",
  "Within 1 month",
];

const FLEX_WINDOWS = [
  "Immediately",
  "Next 15 days",
  "Next month",
  "Next 2–3 months",
];

const FLEX_DURATIONS = [
  "Short stay · 1–3 mo",
  "Semester · 4–6 mo",
  "Long term · 6+ mo",
];

function toIsoDate(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

function getMonthGrid(year, monthIndex) {
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const label = new Date(year, monthIndex, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      day,
      iso: toIsoDate(year, monthIndex, day),
    });
  }
  return { label, cells };
}

export default function WhenCalendarPopover({ whenState, onChange }) {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const todayIso = toIsoDate(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const [monthOffset, setMonthOffset] = useState(0);

  const primaryMonthDate = new Date(
    today.getFullYear(),
    today.getMonth() + monthOffset,
    1
  );
  const secondaryMonthDate = new Date(
    today.getFullYear(),
    today.getMonth() + monthOffset + 1,
    1
  );

  const firstMonth = getMonthGrid(
    primaryMonthDate.getFullYear(),
    primaryMonthDate.getMonth()
  );
  const secondMonth = getMonthGrid(
    secondaryMonthDate.getFullYear(),
    secondaryMonthDate.getMonth()
  );

  const activeTab = whenState.mode || "dates";
  const hasSelection = Boolean(
    whenState.date || whenState.flexWindow || whenState.flexDuration
  );

  const handleTabChange = (mode) => {
    onChange({ ...whenState, mode });
  };

  const renderMonth = (monthData, showPrev, showNext) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        {showPrev ? (
          <button
            type="button"
            disabled={monthOffset <= 0}
            onClick={() => setMonthOffset((prev) => Math.max(0, prev - 1))}
            aria-label="Previous month"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--rs-cream-beige)] bg-white text-[var(--rs-ink)] transition-colors hover:bg-[var(--rs-warm-bg)] disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        ) : (
          <span className="h-9 w-9" />
        )}

        <p className="text-sm font-bold text-[var(--rs-ink)]">
          {monthData.label}
        </p>

        {showNext ? (
          <button
            type="button"
            onClick={() => setMonthOffset((prev) => prev + 1)}
            aria-label="Next month"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--rs-cream-beige)] bg-white text-[var(--rs-ink)] transition-colors hover:bg-[var(--rs-warm-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <span className="h-9 w-9" />
        )}
      </div>

      <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-[var(--rs-muted)]">
        {WEEKDAYS.map((wd, idx) => (
          <span key={idx} className="py-1">
            {wd}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {monthData.cells.map((cell, idx) => {
          if (!cell) {
            return <span key={`empty-${idx}`} className="h-10 w-10" />;
          }
          const isPast = cell.iso < todayIso;
          const isSelected = whenState.date === cell.iso;
          const isToday = cell.iso === todayIso;

          return (
            <div key={cell.iso} className="flex items-center justify-center">
              <button
                type="button"
                disabled={isPast}
                aria-label={`Select move-in date ${cell.iso}`}
                aria-pressed={isSelected}
                onClick={() =>
                  onChange({
                    ...whenState,
                    mode: "dates",
                    date: isSelected ? "" : cell.iso,
                    flexibility: whenState.flexibility || "Exact date",
                  })
                }
                className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 ${
                  isPast
                    ? "text-[var(--rs-muted)]/35 cursor-not-allowed"
                    : isSelected
                    ? "bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)] cursor-pointer"
                    : isToday
                    ? "border border-[var(--rs-burgundy)]/45 text-[var(--rs-burgundy)] hover:bg-[var(--rs-cream-beige)]/65 cursor-pointer"
                    : "text-[var(--rs-ink)] hover:bg-[var(--rs-cream-beige)]/65 cursor-pointer"
                }`}
              >
                {cell.day}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="w-full rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-4 shadow-2xl sm:p-6 md:w-[700px]">
      {/* Top Segmented Toggle */}
      <div className="flex items-center justify-between gap-3">
        <div className="mx-auto inline-flex rounded-full border border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] p-1">
          {[
            { id: "dates", label: "Dates" },
            { id: "flexible", label: "Flexible" },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`relative min-h-[38px] rounded-full px-5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${
                  active ? "text-[var(--rs-ink)]" : "text-[var(--rs-muted)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="when-calendar-tab"
                    transition={APPLE_SPRING}
                    className="absolute inset-0 rounded-full bg-white shadow-xs"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === "dates" ? (
        <div className="mt-5 space-y-5">
          {/* Dual Month Grid on Desktop, 1 Month on Mobile */}
          <div className="grid gap-6 md:grid-cols-2">
            <div>{renderMonth(firstMonth, true, false)}</div>
            <div className="hidden md:block">
              {renderMonth(secondMonth, false, true)}
            </div>
            <div className="flex justify-end md:hidden">
              <button
                type="button"
                onClick={() => setMonthOffset((prev) => prev + 1)}
                aria-label="Next month"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[var(--rs-cream-beige)] px-3 text-xs font-semibold text-[var(--rs-ink)] hover:bg-[var(--rs-warm-bg)]"
              >
                <span>Next month</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Flexibility Chips */}
          <div className="flex items-center gap-2 overflow-x-auto border-t border-[var(--rs-cream-beige)]/60 pt-4 pb-1">
            {QUICK_FLEX_CHIPS.map((chip) => {
              const selected = (whenState.flexibility || "Exact date") === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...whenState,
                      mode: "dates",
                      flexibility: chip,
                    })
                  }
                  className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${
                    selected
                      ? "border-[var(--rs-burgundy)] bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)]"
                      : "border-[var(--rs-cream-beige)] bg-white text-[var(--rs-ink)] hover:bg-[var(--rs-warm-bg)]"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-[var(--rs-ink)]">
              When are you planning to move in?
            </p>
            <div className="flex flex-wrap gap-2">
              {FLEX_WINDOWS.map((opt) => {
                const selected = whenState.flexWindow === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...whenState,
                        mode: "flexible",
                        flexWindow: selected ? "" : opt,
                      })
                    }
                    className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${
                      selected
                        ? "border-[var(--rs-burgundy)] bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)]"
                        : "border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] text-[var(--rs-ink)] hover:bg-[var(--rs-cream-beige)]/45"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 border-t border-[var(--rs-cream-beige)]/60 pt-4">
            <p className="text-xs font-bold text-[var(--rs-ink)]">
              Expected stay duration
            </p>
            <div className="flex flex-wrap gap-2">
              {FLEX_DURATIONS.map((opt) => {
                const selected = whenState.flexDuration === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...whenState,
                        mode: "flexible",
                        flexDuration: selected ? "" : opt,
                      })
                    }
                    className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${
                      selected
                        ? "border-[var(--rs-burgundy)] bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)]"
                        : "border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] text-[var(--rs-ink)] hover:bg-[var(--rs-cream-beige)]/45"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {hasSelection && (
        <div className="mt-4 flex justify-end border-t border-[var(--rs-cream-beige)]/60 pt-3">
          <button
            type="button"
            onClick={() =>
              onChange({
                mode: activeTab,
                date: "",
                flexibility: "Exact date",
                flexWindow: "",
                flexDuration: "",
              })
            }
            className="min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold text-[var(--rs-burgundy)] underline underline-offset-2 hover:bg-[var(--rs-warm-bg)] cursor-pointer"
          >
            Clear date
          </button>
        </div>
      )}
    </div>
  );
}

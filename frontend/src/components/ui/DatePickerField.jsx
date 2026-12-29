import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { APPLE_EASE } from "./motionConfig";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function toIsoDate(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

function parseIsoDate(iso) {
  if (!iso || typeof iso !== "string") return null;
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
}

function formatDisplayDate(iso) {
  const date = parseIsoDate(iso);
  if (!date) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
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

export default function DatePickerField({
  id,
  value = "",
  onChange,
  min,
  placeholder = "Select date",
  required = false,
  className = "",
  "aria-describedby": ariaDescribedBy,
}) {
  const [open, setOpen] = useState(false);
  const generatedId = useId();
  const valueId = `${generatedId}-value`;
  const requiredId = `${generatedId}-required`;

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, [open]);

  const todayIso = toIsoDate(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const minIso = min || todayIso;
  const minDateObj = useMemo(() => parseIsoDate(minIso) || today, [minIso, today]);

  const [viewMonth, setViewMonth] = useState(() => ({
    year: minDateObj.getFullYear(),
    month: minDateObj.getMonth(),
  }));
  const [coords, setCoords] = useState({
    top: 0,
    left: 12,
    width: 320,
    placement: "bottom",
  });

  const triggerRef = useRef(null);
  const popoverRef = useRef(null);

  const updatePosition = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const popW = Math.min(332, vw - 24);
    const estH = Math.min(popoverRef.current?.offsetHeight || 400, vh - 24);
    const spaceBelow = vh - rect.bottom;
    const flipUp = spaceBelow < estH + 8 && rect.top > estH + 8;

    const top = flipUp
      ? Math.max(12, rect.top - estH - 8)
      : Math.max(12, Math.min(vh - estH - 12, rect.bottom + 8));
    const left = Math.min(Math.max(12, rect.left), Math.max(12, vw - popW - 12));

    setCoords({
      top,
      left,
      width: popW,
      placement: flipUp ? "top" : "bottom",
    });
  };

  useEffect(() => {
    if (!open) return;

    const selected = parseIsoDate(value);
    if (selected && value >= minIso) {
      setViewMonth({
        year: selected.getFullYear(),
        month: selected.getMonth(),
      });
    } else {
      setViewMonth({
        year: minDateObj.getFullYear(),
        month: minDateObj.getMonth(),
      });
    }

    updatePosition();
    const rafId = requestAnimationFrame(() => {
      updatePosition();
      popoverRef.current?.focus({ preventScroll: true });
    });

    const handleReposition = () => updatePosition();
    const handleMouseDown = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        popoverRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleFocusIn = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        popoverRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("focusin", handleFocusIn);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("focusin", handleFocusIn);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, value, minIso, minDateObj]);

  useEffect(() => {
    if (!open) return;
    const rafId = requestAnimationFrame(() => updatePosition());
    return () => cancelAnimationFrame(rafId);
  }, [open, viewMonth]);

  const isAtMinMonth =
    viewMonth.year < minDateObj.getFullYear() ||
    (viewMonth.year === minDateObj.getFullYear() &&
      viewMonth.month <= minDateObj.getMonth());

  const monthData = getMonthGrid(viewMonth.year, viewMonth.month);
  const displayLabel = formatDisplayDate(value);

  const goPrevMonth = () => {
    if (isAtMinMonth) return;
    setViewMonth((prev) => {
      const nextDate = new Date(prev.year, prev.month - 1, 1);
      return { year: nextDate.getFullYear(), month: nextDate.getMonth() };
    });
  };

  const goNextMonth = () => {
    setViewMonth((prev) => {
      const nextDate = new Date(prev.year, prev.month + 1, 1);
      return { year: nextDate.getFullYear(), month: nextDate.getMonth() };
    });
  };

  const selectDate = (iso) => {
    onChange(iso);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const canSelectToday = todayIso >= minIso;
  const describedByIds = [
    valueId,
    required ? requiredId : null,
    ariaDescribedBy,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="relative mt-1">
      {required && (
        <>
          <span id={requiredId} className="sr-only">
            Required
          </span>
          <input
            type="text"
            required
            tabIndex={-1}
            aria-hidden="true"
            value={value || ""}
            onChange={() => {}}
            onInvalid={(e) => {
              e.preventDefault();
              setOpen(true);
              triggerRef.current?.focus();
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px w-full opacity-0"
          />
        </>
      )}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={describedByIds || undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-h-[44px] sm:min-h-[38px] w-full items-center justify-between gap-2 rounded-xl border border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] px-3 py-2 text-left text-xs transition-colors hover:border-[var(--rs-burgundy)]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer ${className}`}
      >
        <span
          id={valueId}
          className={`truncate tabular-nums ${
            displayLabel
              ? "font-medium text-[var(--rs-ink)]"
              : "font-normal text-[var(--rs-muted)]"
          }`}
        >
          {displayLabel || placeholder}
        </span>
        <Calendar className="h-4 w-4 shrink-0 text-[var(--rs-burgundy)]" />
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={popoverRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="false"
                aria-label="Choose date"
                initial={{
                  opacity: 0,
                  y: coords.placement === "top" ? 6 : -6,
                  scale: 0.98,
                }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: coords.placement === "top" ? 4 : -4,
                  scale: 0.98,
                }}
                transition={{ duration: 0.16, ease: APPLE_EASE }}
                style={{
                  position: "fixed",
                  top: `${coords.top}px`,
                  left: `${coords.left}px`,
                  width: `${coords.width}px`,
                }}
                className="z-[60] max-h-[calc(100vh-24px)] overflow-y-auto rounded-3xl border border-[var(--rs-cream-beige)] bg-white p-4 shadow-2xl focus:outline-none"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <button
                      type="button"
                      disabled={isAtMinMonth}
                      onClick={goPrevMonth}
                      aria-label="Previous month"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--rs-cream-beige)] bg-white text-[var(--rs-ink)] transition-colors hover:bg-[var(--rs-warm-bg)] disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <p className="text-sm font-bold text-[var(--rs-ink)]">
                      {monthData.label}
                    </p>

                    <button
                      type="button"
                      onClick={goNextMonth}
                      aria-label="Next month"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--rs-cream-beige)] bg-white text-[var(--rs-ink)] transition-colors hover:bg-[var(--rs-warm-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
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
                        return <span key={`empty-${idx}`} className="h-9 w-9" />;
                      }
                      const isPast = cell.iso < minIso;
                      const isSelected = value === cell.iso;
                      const isToday = cell.iso === todayIso;

                      return (
                        <div
                          key={cell.iso}
                          className="flex items-center justify-center"
                        >
                          <button
                            type="button"
                            disabled={isPast}
                            aria-label={`Select date ${cell.iso}`}
                            aria-pressed={isSelected}
                            onClick={() => selectDate(cell.iso)}
                            className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 ${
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

                  <div className="flex items-center justify-between border-t border-[var(--rs-cream-beige)]/60 pt-2.5">
                    <button
                      type="button"
                      disabled={!value}
                      onClick={() => selectDate("")}
                      className="min-h-[44px] sm:min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--rs-muted)] hover:text-[var(--rs-burgundy)] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      disabled={!canSelectToday}
                      onClick={() => selectDate(todayIso)}
                      className="min-h-[44px] sm:min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--rs-burgundy)] hover:bg-[var(--rs-warm-bg)] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 cursor-pointer"
                    >
                      Today
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}

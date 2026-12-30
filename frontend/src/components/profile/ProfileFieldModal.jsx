import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import Button from "../ui/Button";

export default function ProfileFieldModal({
  field,
  initialValue = "",
  onClose,
  onSave,
}) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState("");
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = Boolean(field);

  useEffect(() => {
    if (field) {
      setValue(initialValue ?? "");
      setError("");
    }
  }, [field, initialValue]);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement;
    const focusTarget = inputRef.current || dialogRef.current;
    focusTarget?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onCloseRef.current?.();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.getClientRects().length > 0);
        if (focusable.length === 0) {
          e.preventDefault();
          dialogRef.current.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (e.shiftKey) {
          if (
            active === first ||
            active === dialogRef.current ||
            !dialogRef.current.contains(active)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (
        previousFocusRef.current &&
        previousFocusRef.current.isConnected &&
        typeof previousFocusRef.current.focus === "function"
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  if (!field) return null;

  const Icon = field.icon;
  const isTextarea = field.type === "textarea";
  const isChips = field.type === "chips";
  const maxLength = field.maxLength;
  const currentLength = String(value || "").length;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = String(value || "").trim();
    if (trimmed) {
      if (field.type === "number") {
        const num = Number(trimmed);
        if (Number.isNaN(num)) {
          setError("Please enter a valid number.");
          return;
        }
        if (field.min !== undefined && num < field.min) {
          setError(`Value must be at least ${field.min}.`);
          return;
        }
        if (field.max !== undefined && num > field.max) {
          setError(`Value cannot exceed ${field.max}.`);
          return;
        }
      }
      if (field.type === "tel") {
        const digits = trimmed.replace(/[\s()-]/g, "");
        if (!/^\+?\d{10,15}$/.test(digits)) {
          setError("Please enter a valid 10 to 15 digit phone number.");
          return;
        }
      }
      if (maxLength && trimmed.length > maxLength) {
        setError(`Cannot exceed ${maxLength} characters.`);
        return;
      }
    }
    setError("");
    onSave(field.key, trimmed);
  };

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-field-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCloseRef.current?.();
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4 focus:outline-none"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-t-3xl border border-[var(--rs-cream-beige)] bg-white p-6 shadow-xl space-y-5 sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {Icon && (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--rs-cream-beige)]/60 text-[var(--rs-burgundy)]">
                <Icon className="h-4 w-4" />
              </span>
            )}
            <div>
              <h2
                id="profile-field-modal-title"
                className="text-lg font-bold text-[var(--rs-ink)]"
              >
                {field.label}
              </h2>
              {field.helperText && (
                <p className="text-xs text-[var(--rs-muted)]">
                  {field.helperText}
                </p>
              )}
            </div>
          </div>

          <Button
            type="button"
            variant="icon"
            size="sm"
            onClick={() => onCloseRef.current?.()}
            aria-label="Close dialog"
            className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] bg-transparent text-[var(--rs-muted)] hover:bg-[var(--rs-warm-bg)]"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {isChips ? (
          <div className="space-y-2">
            <label
              htmlFor="profile-modal-chips-select"
              className="block text-xs font-semibold text-[var(--rs-ink)]"
            >
              Choose an option
            </label>
            <div
              id="profile-modal-chips-select"
              className="flex flex-wrap gap-2"
            >
              {field.options?.map((option, idx) => {
                const selected = value === option;
                return (
                  <button
                    key={option}
                    ref={idx === 0 ? inputRef : undefined}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setValue(selected ? "" : option)}
                    className={`min-h-[44px] sm:min-h-[38px] rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40 ${
                      selected
                        ? "border-[var(--rs-burgundy)] bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)]"
                        : "border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] text-[var(--rs-ink)] hover:bg-[var(--rs-cream-beige)]/45"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        ) : isTextarea ? (
          <div className="space-y-1.5">
            <label
              htmlFor="profile-modal-input"
              className="block text-xs font-semibold text-[var(--rs-ink)]"
            >
              {field.label}
            </label>
            <textarea
              id="profile-modal-input"
              ref={inputRef}
              rows={4}
              maxLength={maxLength}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={error ? "profile-modal-error" : undefined}
              value={value}
              onChange={(e) => {
                setError("");
                setValue(e.target.value);
              }}
              placeholder={field.placeholder}
              className="w-full rounded-2xl border border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] px-3.5 py-2.5 text-sm text-[var(--rs-ink)] placeholder:text-[var(--rs-muted)] focus:border-[var(--rs-burgundy)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
            />
            {error && (
              <p id="profile-modal-error" role="alert" className="text-xs text-red-700">
                {error}
              </p>
            )}
            {maxLength && (
              <p className="text-right text-[11px] text-[var(--rs-muted)] tabular-nums">
                {currentLength} / {maxLength} characters
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            <label
              htmlFor="profile-modal-input"
              className="block text-xs font-semibold text-[var(--rs-ink)]"
            >
              {field.label}
            </label>
            <input
              id="profile-modal-input"
              ref={inputRef}
              type={field.type || "text"}
              min={field.min}
              max={field.max}
              maxLength={maxLength}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={error ? "profile-modal-error" : undefined}
              value={value}
              onChange={(e) => {
                setError("");
                setValue(e.target.value);
              }}
              placeholder={field.placeholder}
              className="w-full rounded-xl border border-[var(--rs-cream-beige)] bg-[var(--rs-warm-bg)] px-3.5 py-2.5 text-sm text-[var(--rs-ink)] placeholder:text-[var(--rs-muted)] focus:border-[var(--rs-burgundy)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rs-burgundy)]/40"
            />
            {error && (
              <p id="profile-modal-error" role="alert" className="text-xs text-red-700">
                {error}
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-[var(--rs-cream-beige)]/60 pt-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onSave(field.key, "")}
            className="min-h-[44px] sm:min-h-0 text-[var(--rs-muted)]"
          >
            Clear
          </Button>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onCloseRef.current?.()}
              className="min-h-[44px] sm:min-h-0 border-[var(--rs-cream-beige)]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="min-h-[44px] sm:min-h-0"
            >
              Save
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

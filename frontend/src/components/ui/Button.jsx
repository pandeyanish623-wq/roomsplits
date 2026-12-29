import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import { APPLE_TAP_SPRING } from "./motionConfig";

const VARIANT_CLASSES = {
  primary:
    "bg-[var(--rs-burgundy)] text-[var(--rs-warm-bg)] hover:bg-[var(--rs-burgundy-hover)] focus-visible:ring-[var(--rs-burgundy)]/40",
  secondary:
    "border border-[var(--rs-ink)]/20 bg-white text-[var(--rs-ink)] hover:border-[var(--rs-ink)]/40 hover:bg-[var(--rs-warm-bg)] focus-visible:ring-[var(--rs-burgundy)]/30",
  ghost:
    "bg-transparent text-[var(--rs-ink)] hover:bg-[var(--rs-cream-beige)]/45 focus-visible:ring-[var(--rs-burgundy)]/30",
  danger:
    "bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-600/40",
  icon:
    "rounded-full bg-[var(--rs-cream-beige)]/70 text-[var(--rs-burgundy)] hover:bg-[var(--rs-cream-beige)] focus-visible:ring-[var(--rs-burgundy)]/35",
};

const SIZE_CLASSES = {
  sm: "h-9 px-3.5 text-xs gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2.5",
};

const ICON_SIZE_CLASSES = {
  sm: "h-9 w-9 p-0",
  md: "h-11 w-11 p-0",
  lg: "h-12 w-12 p-0",
};

export function getButtonClasses({
  variant = "primary",
  size = "md",
  pill = false,
  className = "",
} = {}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const isIcon = variant === "icon";
  const sizeClass = isIcon
    ? ICON_SIZE_CLASSES[size] || ICON_SIZE_CLASSES.md
    : SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const radiusClass = isIcon || pill ? "rounded-full" : "rounded-lg";

  return `inline-flex items-center justify-center font-semibold whitespace-nowrap active:scale-[0.96] transition-[transform,background-color,border-color,color,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--rs-warm-bg)] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer ${radiusClass} ${variantClass} ${sizeClass} ${className}`;
}

export default function Button({
  children,
  variant = "primary",
  size = "md",
  pill = false,
  isLoading = false,
  disabled = false,
  type = "button",
  className = "",
  ...props
}) {
  const isDisabled = disabled || isLoading;
  const tapScale = variant === "icon" ? 0.92 : 0.96;

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      whileTap={isDisabled ? undefined : { scale: tapScale }}
      transition={APPLE_TAP_SPRING}
      className={getButtonClasses({ variant, size, pill, className })}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
      {children}
    </motion.button>
  );
}

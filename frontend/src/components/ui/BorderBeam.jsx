import { motion, useReducedMotion } from "motion/react";

export default function BorderBeam({
  size = 150,
  duration = 8,
  delay = 0,
  borderWidth = 2,
  borderRadius = 24,
  colorFrom = "#590907",
  colorTo = "#D9B382",
  reverse = false,
  initialOffset = 0,
  className = "",
  style = {},
}) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 rounded-[inherit] border-transparent ${className}`}
      style={{
        borderWidth: `${borderWidth}px`,
        borderStyle: "solid",
        maskImage:
          "linear-gradient(#fff, #fff), linear-gradient(#fff, #fff)",
        WebkitMaskImage:
          "linear-gradient(#fff, #fff), linear-gradient(#fff, #fff)",
        maskClip: "padding-box, border-box",
        WebkitMaskClip: "padding-box, border-box",
        maskComposite: "exclude",
        WebkitMaskComposite: "xor",
        ...style,
      }}
    >
      <motion.div
        className="absolute aspect-square"
        style={{
          width: `${size}px`,
          offsetPath: `rect(0 auto auto 0 round ${borderRadius}px)`,
          background: `linear-gradient(${
            reverse ? "to right" : "to left"
          }, ${colorFrom}, ${colorTo}, transparent)`,
        }}
        initial={{
          offsetDistance: `${initialOffset}%`,
        }}
        animate={{
          offsetDistance: reverse
            ? [`${100 - initialOffset}%`, `${-initialOffset}%`]
            : [`${initialOffset}%`, `${100 + initialOffset}%`],
        }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration,
          delay: -delay,
        }}
      />
    </div>
  );
}

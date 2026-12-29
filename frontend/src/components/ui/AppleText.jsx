import { motion } from "motion/react";
import { APPLE_EASE } from "./motionConfig";

export function AppleRevealText({
  children,
  className = "",
  delay = 0,
  as = "div",
}) {
  const Component = motion[as] || motion.div;

  return (
    <Component
      initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.45, delay, ease: APPLE_EASE }}
      className={className}
    >
      {children}
    </Component>
  );
}

export function AppleLoadingText({ children, className = "" }) {
  return (
    <span className={`apple-shimmer-text inline-block ${className}`}>
      {children}
    </span>
  );
}

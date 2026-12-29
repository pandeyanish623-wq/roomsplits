import { useCallback, useEffect, useRef } from "react";

/**
 * Lightweight pointer-tracking metallic sheen overlay matching ReflectiveCard's
 * warm RoomSplits palette without mounting extra WebGL contexts on grid cards.
 */
function ReflectiveSheenOverlay() {
  return (
    <>
      <div aria-hidden="true" className="rs-reflective-sheen">
        <span className="rs-reflective-sheen__glare" />
        <span className="rs-reflective-sheen__band" />
      </div>
      <div aria-hidden="true" className="rs-reflective-rim" />
    </>
  );
}

/**
 * Property card wrapper that synchronizes calm hover motion with a 60-120fps
 * CSS-variable pointer glare overlay (zero React re-renders per pixel).
 */
export default function ReflectiveSheenCard({
  as: Component = "div",
  className = "",
  children,
  ...rest
}) {
  const hostRef = useRef(null);
  const rafRef = useRef(null);
  const targetRef = useRef({ x: 50, y: 30 });
  const trackingEnabledRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateTracking = () => {
      trackingEnabledRef.current = hoverQuery.matches && !motionQuery.matches;
    };
    updateTracking();

    hoverQuery.addEventListener?.("change", updateTracking);
    motionQuery.addEventListener?.("change", updateTracking);
    return () => {
      hoverQuery.removeEventListener?.("change", updateTracking);
      motionQuery.removeEventListener?.("change", updateTracking);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const commitCoords = useCallback(() => {
    rafRef.current = null;
    const node = hostRef.current;
    if (!node) return;
    node.style.setProperty("--rs-mx", `${targetRef.current.x.toFixed(1)}%`);
    node.style.setProperty("--rs-my", `${targetRef.current.y.toFixed(1)}%`);
  }, []);

  const handlePointerMove = (e) => {
    if (!trackingEnabledRef.current) return;
    const node = hostRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    targetRef.current = { x, y };
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(commitCoords);
    }
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const node = hostRef.current;
    if (!node) return;
    node.style.setProperty("--rs-mx", "50%");
    node.style.setProperty("--rs-my", "30%");
  };

  return (
    <Component
      ref={hostRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`rs-property-card-hover ${className}`}
      {...rest}
    >
      <ReflectiveSheenOverlay />
      {children}
    </Component>
  );
}

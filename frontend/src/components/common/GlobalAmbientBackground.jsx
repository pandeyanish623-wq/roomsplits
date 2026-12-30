/**
 * Global RoomSplits illustration pattern background.
 * Uses 75% transparency (0.25 opacity) with multiply blending over --rs-warm-bg
 * so foreground text and cards stay crisp and easy to read across every route.
 */
export default function GlobalAmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--rs-warm-bg)] select-none"
    >
      <div className="rs-pattern-bg absolute inset-0" />
    </div>
  );
}

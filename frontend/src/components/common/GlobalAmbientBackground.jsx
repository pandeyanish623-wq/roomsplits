import Antigravity from "../ui/Antigravity";

export default function GlobalAmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <Antigravity
        colors={["#590907", "#C9A277", "#8E2A25"]}
        colorMode="flow"
        colorSpeed={0.04}
        count={900}
        magnetRadius={18}
        ringRadius={16}
        particleSize={0.95}
        particleVariance={0.28}
        waveAmplitude={0.9}
        waveSpeed={0.35}
        particleShape="sphere"
        fieldMode="attract"
        ambient={0.08}
        autoAnimate={true}
        interactive={true}
        clickRipple={true}
        clickBurst={false}
        lightMode={true}
        opacity={0.28}
        maxDevicePixelRatio={1.5}
      />
    </div>
  );
}

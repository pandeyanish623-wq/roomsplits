import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Fingerprint } from "lucide-react";
import "./ReflectiveCard.css";

const THEMES = {
  dark: {
    baseColor: [0.114, 0.11, 0.133],
    ink: "#f4f4f6",
    muted: "#a1a1aa",
    rim: "rgba(255, 255, 255, 0.14)",
    shadow: "0 24px 50px -18px rgba(0, 0, 0, 0.6)",
    fallbackBg: "linear-gradient(135deg, #1d1c22 0%, #26252d 100%)",
  },
  light: {
    baseColor: [0.91, 0.91, 0.92],
    ink: "#18181b",
    muted: "#52525b",
    rim: "rgba(0, 0, 0, 0.1)",
    shadow: "0 20px 44px -18px rgba(0, 0, 0, 0.14)",
    fallbackBg: "linear-gradient(135deg, #f3f4f6 0%, #e7e7ea 100%)",
  },
  roomsplits: {
    baseColor: [0.98, 0.969, 0.949], // #FAF7F2 (--rs-warm-bg)
    secondaryColor: [0.969, 0.937, 0.89], // #F7EFE3 soft warm cream (AA >= 5:1 for --rs-muted)
    ink: "#2b1d1b", // --rs-ink
    muted: "#6b5b58", // --rs-muted
    rim: "rgba(89, 9, 7, 0.12)", // --rs-burgundy subtle rim
    shadow:
      "0 22px 46px -18px rgba(89, 9, 7, 0.14), 0 8px 18px -10px rgba(43, 29, 27, 0.08)",
    fallbackBg:
      "linear-gradient(135deg, #FAF7F2 0%, #F7EFE3 58%, #F1E3D0 100%)",
  },
};

function hexToRgbNormalized(hex) {
  if (!hex || typeof hex !== "string") return [0.91, 0.824, 0.71];
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.91, 0.824, 0.71];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;
uniform vec3 uBase;
uniform vec3 uSecondary;
uniform vec3 uTint;
uniform float uMetalness;
uniform float uRoughness;
uniform float uWarp;
uniform float uShine;
uniform float uGlare;
uniform float uGrayscale;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 uv = vUv;
  float aspect = max(uResolution.x / max(uResolution.y, 1.0), 0.5);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  vec2 pointerCentered = vec2((uPointer.x - 0.5) * aspect, (1.0 - uPointer.y) - 0.5);
  float dist = length(p - pointerCentered);

  float n1 = noise(uv * 3.2 + vec2(uTime * 0.08, -uTime * 0.05));
  float n2 = noise(uv * 6.0 - vec2(uTime * 0.06, uTime * 0.04));
  float brushed = mix(n1, n2, 0.45);

  // Soft brushed studio bands + subtle cursor-tracked sheen
  float band = sin((p.x * 3.6 + p.y * 2.2) + brushed * (1.8 + uWarp * 2.2) + pointerCentered.x * 1.6);
  float studioLight = smoothstep(-0.85, 0.95, band) * (0.14 + uShine * 0.16);

  float spotRadius = mix(0.45, 0.95, uRoughness);
  float spot = exp(- (dist * dist) / (spotRadius * spotRadius)) * (0.28 + uGlare * 0.45);

  vec3 baseCol = mix(uBase, uSecondary, clamp(uv.y * 0.7 + brushed * 0.25, 0.0, 1.0));
  vec3 tintWash = mix(baseCol, uTint, 0.18 + uMetalness * 0.22);
  vec3 col = mix(baseCol, tintWash, 1.0 - uGrayscale * 0.35);

  col += uTint * studioLight * 0.22;
  col += vec3(1.0, 0.992, 0.975) * spot * (0.18 + uShine * 0.14);

  // Keep overall surface bright and readable for dark ink text
  col = clamp(col, vec3(0.0), vec3(1.0));
  fragColor = vec4(col, 1.0);
}
`;

export default function ReflectiveCard({
  children,
  theme = "roomsplits",
  tint = "#E8D2B5",
  width = "100%",
  height = "auto",
  radius = 24,
  webcam = false,
  enableTilt = true,
  tiltStrength = 1.8,
  metalness = 0.5,
  roughness = 0.38,
  warp = 0.35,
  shine = 0.55,
  glare = 0.38,
  grayscale = 0.5,
  className = "",
  style = {},
}) {
  const cardRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerTargetRef = useRef({ x: 0.5, y: 0.35 });
  const pointerCurrentRef = useRef({ x: 0.5, y: 0.35 });
  const prefersReducedRef = useRef(false);
  const [webglReady, setWebglReady] = useState(true);

  const activeTheme = THEMES[theme] || THEMES.roomsplits;

  useEffect(() => {
    // Never request webcam when webcam={false}
    if (webcam) {
      setWebglReady(false);
      return undefined;
    }

    const motionQuery =
      typeof window !== "undefined"
        ? window.matchMedia?.("(prefers-reduced-motion: reduce)")
        : null;
    let prefersReduced = Boolean(motionQuery?.matches);
    prefersReducedRef.current = prefersReduced;

    const canvas = canvasRef.current;
    const card = cardRef.current;
    if (!canvas || !card) return undefined;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: true,
      powerPreference: "low-power",
    });

    if (!gl) {
      setWebglReady(false);
      return undefined;
    }

    const compile = (type, src) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setWebglReady(false);
      return undefined;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglReady(false);
      return undefined;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglReady(false);
      return undefined;
    }

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPosition = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uPointer = gl.getUniformLocation(program, "uPointer");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uBase = gl.getUniformLocation(program, "uBase");
    const uSecondary = gl.getUniformLocation(program, "uSecondary");
    const uTint = gl.getUniformLocation(program, "uTint");
    const uMetalness = gl.getUniformLocation(program, "uMetalness");
    const uRoughness = gl.getUniformLocation(program, "uRoughness");
    const uWarp = gl.getUniformLocation(program, "uWarp");
    const uShine = gl.getUniformLocation(program, "uShine");
    const uGlare = gl.getUniformLocation(program, "uGlare");
    const uGrayscale = gl.getUniformLocation(program, "uGrayscale");

    const tintRgb = hexToRgbNormalized(tint);
    const baseRgb = activeTheme.baseColor;
    const secondaryRgb = activeTheme.secondaryColor || activeTheme.baseColor;

    let rafId = null;
    let isVisible = true;
    const start = performance.now();

    const renderFrame = (now) => {
      const cur = pointerCurrentRef.current;
      const tgt = pointerTargetRef.current;
      cur.x += (tgt.x - cur.x) * 0.12;
      cur.y += (tgt.y - cur.y) * 0.12;

      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uPointer, cur.x, cur.y);
      gl.uniform1f(uTime, prefersReduced ? 0 : (now - start) / 1000);
      gl.uniform3fv(uBase, baseRgb);
      gl.uniform3fv(uSecondary, secondaryRgb);
      gl.uniform3fv(uTint, tintRgb);
      gl.uniform1f(uMetalness, metalness);
      gl.uniform1f(uRoughness, roughness);
      gl.uniform1f(uWarp, warp);
      gl.uniform1f(uShine, shine);
      gl.uniform1f(uGlare, glare);
      gl.uniform1f(uGrayscale, grayscale);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (enableTilt && !prefersReduced) {
        const rx = (0.5 - cur.y) * tiltStrength * 2;
        const ry = (cur.x - 0.5) * tiltStrength * 2;
        card.style.transform = `perspective(1100px) rotateX(${rx.toFixed(
          2
        )}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
    };

    const drawFrame = (now) => {
      if (!isVisible || prefersReduced) {
        rafId = null;
        return;
      }
      renderFrame(now);
      rafId = requestAnimationFrame(drawFrame);
    };

    const resize = () => {
      const rect = card.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const nextW = Math.max(1, Math.round(rect.width * dpr));
      const nextH = Math.max(1, Math.round(rect.height * dpr));
      const changed = canvas.width !== nextW || canvas.height !== nextH;
      if (changed) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (changed && prefersReduced) {
        renderFrame(start);
      }
    };

    resize();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => resize())
        : null;
    ro?.observe(card);

    if (prefersReduced) {
      renderFrame(start);
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    const handleMotionChange = (e) => {
      prefersReduced = Boolean(e.matches);
      prefersReducedRef.current = prefersReduced;
      if (prefersReduced) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        card.style.transform = "";
        renderFrame(start);
      } else if (isVisible && rafId === null) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };
    motionQuery?.addEventListener?.("change", handleMotionChange);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = Boolean(entry?.isIntersecting);
              if (isVisible && !prefersReduced && rafId === null) {
                rafId = requestAnimationFrame(drawFrame);
              } else if (!isVisible && rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
              }
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(card);

    const handleContextLost = (e) => {
      e.preventDefault();
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      setWebglReady(false);
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      motionQuery?.removeEventListener?.("change", handleMotionChange);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      card.style.transform = "";
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [
    webcam,
    tint,
    metalness,
    roughness,
    warp,
    shine,
    glare,
    grayscale,
    enableTilt,
    tiltStrength,
    activeTheme,
  ]);

  const handlePointerMove = (e) => {
    const card = cardRef.current;
    if (!card || prefersReducedRef.current) return;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerTargetRef.current = {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerLeave = () => {
    pointerTargetRef.current = { x: 0.5, y: 0.35 };
    if (cardRef.current && enableTilt && !prefersReducedRef.current) {
      cardRef.current.style.transform =
        "perspective(1100px) rotateX(0deg) rotateY(0deg)";
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`reflective-card ${className}`}
      style={{
        width,
        height,
        "--rc-radius": `${radius}px`,
        "--rc-rim": activeTheme.rim,
        "--rc-shadow": activeTheme.shadow,
        "--rc-ink": activeTheme.ink,
        "--rc-fallback-bg": activeTheme.fallbackBg,
        ...style,
      }}
    >
      {webglReady && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="reflective-card__canvas"
        />
      )}
      <div aria-hidden="true" className="reflective-card__rim" />
      <div className="reflective-card__content">
        {children || (
          <div className="flex items-center justify-between p-6">
            <BadgeCheck className="h-6 w-6 text-[var(--rs-burgundy)]" />
            <Fingerprint className="h-6 w-6 text-[var(--rs-muted)]" />
          </div>
        )}
      </div>
    </div>
  );
}

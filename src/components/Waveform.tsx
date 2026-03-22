import { useAnimationFrame } from "framer-motion";
import { useRef, useState, useCallback } from "react";

interface Props {
  bars?: number;
  active?: boolean;
  className?: string;
  variant?: "hero" | "compact" | "stage";
  mood?: string;
}

const moodHue: Record<string, string> = {
  melancholic: "210 16% 54%",
  powerful: "345 20% 34%",
  dreamy: "42 32% 60%",
  intimate: "22 28% 46%",
  nocturnal: "290 10% 42%",
  ethereal: "90 10% 42%",
};

function generateHeights(count: number, time: number, active: boolean, variant: string): number[] {
  return Array.from({ length: count }, (_, i) => {
    const center = count / 2;
    const normalizedPos = (i - center) / center;
    const distance = Math.abs(normalizedPos);

    // Organic envelope
    const envelope = Math.pow(1 - distance, variant === "stage" ? 2.0 : 1.5);

    const speed = active ? 1.0 : 0.4;
    const wave1 = Math.sin(i * 0.25 + time * 1.1 * speed) * 0.4;
    const wave2 = Math.sin(i * 0.6 + time * 0.7 * speed) * 0.25;
    const wave3 = Math.sin(i * 1.4 + time * 1.8 * speed) * 0.15;
    const wave4 = Math.cos(i * 0.12 + time * 0.4 * speed) * 0.2;

    const combined = 0.5 + wave1 + wave2 + wave3 + wave4;

    const maxH = variant === "stage" ? 160 : variant === "hero" ? 100 : 60;
    const minH = active ? 3 : 2;

    return minH + combined * envelope * (active ? maxH : maxH * 0.6);
  });
}

export default function Waveform({ bars = 80, active = false, className = "", variant = "compact", mood }: Props) {
  const timeRef = useRef(0);
  const [heights, setHeights] = useState<number[]>(() => generateHeights(bars, 0, active, variant));

  const updateHeights = useCallback(() => {
    setHeights(generateHeights(bars, timeRef.current, active, variant));
  }, [bars, active, variant]);

  useAnimationFrame((_, delta) => {
    timeRef.current += delta * 0.001;
    updateHeights();
  });

  const isStage = variant === "stage";
  const isHero = variant === "hero" || isStage;
  const barWidth = isStage ? 3 : isHero ? 2.5 : 2;
  const gap = isStage ? 4 : isHero ? 3 : 2;

  const accentHsl = mood && moodHue[mood] ? moodHue[mood] : "22 28% 46%";

  return (
    <div className={`relative ${className}`}>
      {/* Atmospheric glow for stage variant */}
      {isStage && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className="w-[70%] h-40 rounded-full blur-[80px]"
            style={{
              background: `radial-gradient(ellipse, hsl(${accentHsl} / 0.08), transparent 70%)`,
              animation: "stage-pulse 6s ease-in-out infinite",
            }}
          />
        </div>
      )}

      {isHero && !isStage && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className="w-[50%] h-24 rounded-full opacity-[0.04] blur-3xl"
            style={{ background: `linear-gradient(90deg, hsl(var(--burgundy)), hsl(var(--copper)), hsl(var(--pale-gold)))` }}
          />
        </div>
      )}

      <div className="flex items-center justify-center relative z-10" style={{ gap }}>
        {heights.map((h, i) => {
          const center = bars / 2;
          const distance = Math.abs(i - center) / center;
          const envelope = Math.pow(1 - distance, isStage ? 2.0 : 1.5);

          const accentStrength = isStage
            ? envelope * 0.5
            : isHero
              ? envelope * 0.3
              : envelope * 0.15;
          const baseOpacity = isStage
            ? 0.06 + envelope * 0.22
            : isHero
              ? 0.06 + envelope * 0.16
              : 0.05 + envelope * 0.12;

          return (
            <div
              key={i}
              className="rounded-full"
              style={{
                width: barWidth,
                height: Math.max(2, h),
                background: accentStrength > 0.15
                  ? `linear-gradient(180deg, hsl(${accentHsl} / ${accentStrength + 0.12}), hsl(${accentHsl} / ${accentStrength * 0.4}))`
                  : `hsl(var(--foreground) / ${baseOpacity})`,
                transition: "height 0.15s ease-out",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

import { useMemo } from "react";

interface Props {
  bars?: number;
  className?: string;
}

function generateHeights(count: number): number[] {
  return Array.from({ length: count }, (_, i) => {
    const center = count / 2;
    const normalizedPos = (i - center) / center;
    const distance = Math.abs(normalizedPos);
    const envelope = Math.pow(1 - distance, 1.8);

    // Static organic shape using overlapping sines
    const wave1 = Math.sin(i * 0.3) * 0.35;
    const wave2 = Math.sin(i * 0.7) * 0.25;
    const wave3 = Math.cos(i * 0.15) * 0.2;
    const wave4 = Math.sin(i * 1.2) * 0.15;

    const combined = 0.4 + wave1 + wave2 + wave3 + wave4;
    const maxH = 140;
    const minH = 4;

    return minH + Math.max(0, combined) * envelope * maxH;
  });
}

export default function BeatWaveform({ bars = 120, className = "" }: Props) {
  const heights = useMemo(() => generateHeights(bars), [bars]);

  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-[80%] h-48 rounded-full blur-[100px]"
          style={{
            background: "radial-gradient(ellipse, hsl(340 70% 45% / 0.25), hsl(320 60% 35% / 0.1), transparent 70%)",
          }}
        />
      </div>

      <div className="flex items-center justify-center relative z-10" style={{ gap: 3 }}>
        {heights.map((h, i) => {
          const center = bars / 2;
          const distance = Math.abs(i - center) / center;
          const envelope = Math.pow(1 - distance, 1.8);
          const intensity = 0.3 + envelope * 0.7;

          return (
            <div
              key={i}
              className="rounded-full"
              style={{
                width: 2.5,
                height: Math.max(3, h),
                background: `linear-gradient(180deg, hsl(340 75% 55% / ${intensity}), hsl(320 60% 40% / ${intensity * 0.5}))`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

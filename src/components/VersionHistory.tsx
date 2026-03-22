import { OutputVersion } from "@/types";

export default function VersionHistory({ versions }: { versions: OutputVersion[] }) {
  if (versions.length === 0) return null;

  return (
    <div>
      <span className="text-label block mb-4">Alternate Takes</span>
      <div className="space-y-0">
        {versions.map((version, idx) => {
          const date = new Date(version.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
          const isLatest = idx === 0;

          return (
            <div
              key={version.id}
              className={`py-3 border-b border-border/40 cursor-pointer transition-all duration-500 hover:pl-1 ${
                isLatest ? "opacity-100" : "opacity-45 hover:opacity-70"
              }`}
            >
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-foreground/55 font-display">{version.label}</span>
                {isLatest && <span className="text-[9px] text-copper tracking-[0.1em] uppercase">Current</span>}
              </div>
              <span className="text-[10px] text-muted-foreground/25 mt-0.5 block tracking-wide">{date}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

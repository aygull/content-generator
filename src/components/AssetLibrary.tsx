import { Asset } from "@/types";
import { Music, ImageIcon, Video, FileText } from "lucide-react";

const typeIcons: Record<string, typeof Music> = {
  audio: Music,
  image: ImageIcon,
  video: Video,
  text: FileText,
};

export default function AssetLibrary({ assets }: { assets: Asset[] }) {
  if (assets.length === 0) return null;

  return (
    <div>
      <span className="text-label block mb-4">Source Materials</span>
      <div className="space-y-0">
        {assets.map((asset) => {
          const Icon = typeIcons[asset.type] || FileText;
          return (
            <div
              key={asset.id}
              className="flex items-center gap-3 py-3 border-b border-border/40"
            >
              <Icon className="w-3 h-3 text-muted-foreground/25 shrink-0" />
              <span className="text-sm text-foreground/50 truncate flex-1">{asset.name}</span>
              <span className="text-[10px] text-muted-foreground/25 capitalize tracking-wide shrink-0">{asset.type}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

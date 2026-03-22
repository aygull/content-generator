import { X, Link as LinkIcon } from "lucide-react";
import { useRef, useState } from "react";
import { motion } from "framer-motion";

interface Props {
  label: string;
  accept: string;
  icon: "audio" | "image";
  file: File | null;
  url: string;
  onFileChange: (file: File | null) => void;
  onUrlChange: (url: string) => void;
}

export default function AssetInput({ label, accept, icon, file, url, onFileChange, onUrlChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"file" | "url">("file");

  const hasValue = file || url.trim();

  if (hasValue) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-between py-3 px-4 border border-border/40 rounded-sm"
      >
        <div className="flex-1 min-w-0">
          <span className="text-sm text-foreground/60 truncate block">
            {file ? file.name : url}
          </span>
          <span className="text-[10px] text-muted-foreground/35 mt-0.5 block tracking-wide">
            {icon === "audio" ? "Audio source" : "Visual reference"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            onFileChange(null);
            onUrlChange("");
          }}
          className="ml-3 text-muted-foreground/25 hover:text-foreground transition-colors duration-500"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <span className="text-label text-[10px] tracking-[0.15em] flex-shrink-0">{label}</span>
        <div className="flex gap-1 ml-auto">
          <button
            type="button"
            onClick={() => setMode("file")}
            className={`text-[10px] px-2 py-1 rounded-sm transition-colors duration-300 ${
              mode === "file"
                ? "text-foreground/60 bg-foreground/5"
                : "text-muted-foreground/30 hover:text-muted-foreground/50"
            }`}
          >
            File
          </button>
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`text-[10px] px-2 py-1 rounded-sm transition-colors duration-300 ${
              mode === "url"
                ? "text-foreground/60 bg-foreground/5"
                : "text-muted-foreground/30 hover:text-muted-foreground/50"
            }`}
          >
            URL
          </button>
        </div>
      </div>

      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={(e) => onFileChange(e.target.files?.[0] || null)} />

      {mode === "file" ? (
        <motion.button
          type="button"
          whileTap={{ scale: 0.998 }}
          onClick={() => inputRef.current?.click()}
          className="w-full group py-8 border border-dashed border-border/60 hover:border-foreground/15 transition-all duration-700 flex flex-col items-center gap-3 rounded-sm"
        >
          <div className="flex gap-[2px] items-end">
            {Array.from({ length: icon === "audio" ? 7 : 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-foreground/6 group-hover:bg-foreground/12 transition-colors duration-700 rounded-[1px]"
                style={{
                  width: icon === "audio" ? 2 : 5,
                  height: icon === "audio" ? 6 + Math.sin(i * 1.1) * 10 : 5 + (i % 3) * 5,
                }}
              />
            ))}
          </div>
          <span className="text-[11px] text-muted-foreground/35 group-hover:text-muted-foreground/60 transition-colors duration-500">
            {icon === "audio" ? "Drop audio file" : "Drop image file"}
          </span>
          <span className="text-[10px] text-muted-foreground/20 tracking-wide">
            {icon === "audio" ? "MP3, WAV" : "JPG, PNG"}
          </span>
        </motion.button>
      ) : (
        <div className="relative">
          <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/25" />
          <input
            type="url"
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            placeholder={icon === "audio" ? "https://example.com/audio.mp3" : "https://example.com/image.jpg"}
            className="w-full pl-9 pr-4 py-3 bg-transparent border border-border/60 rounded-sm text-sm text-foreground placeholder:text-foreground/10 focus:outline-none focus:border-foreground/20 transition-colors duration-500"
          />
        </div>
      )}
    </div>
  );
}

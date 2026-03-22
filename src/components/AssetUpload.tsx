import { X } from "lucide-react";
import { useRef } from "react";
import { motion } from "framer-motion";

interface Props {
  label: string;
  accept: string;
  icon: "audio" | "image";
  file: File | null;
  onFileChange: (file: File | null) => void;
}

export default function AssetUpload({ label, accept, icon, file, onFileChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => onFileChange(e.target.files?.[0] || null)}
      />
      {file ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-between py-4 border-b border-foreground/8"
        >
          <div className="text-center flex-1">
            <span className="text-sm text-foreground/60">{file.name}</span>
            <span className="text-[10px] text-muted-foreground/35 mt-1 block tracking-wide">
              {icon === "audio" ? "Audio source" : "Visual reference"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onFileChange(null)}
            className="text-muted-foreground/25 hover:text-foreground transition-colors duration-500"
          >
            <X className="w-3 h-3" />
          </button>
        </motion.div>
      ) : (
        <motion.button
          type="button"
          whileTap={{ scale: 0.998 }}
          onClick={() => inputRef.current?.click()}
          className="w-full group py-14 border border-dashed border-border hover:border-foreground/15 transition-all duration-700 flex flex-col items-center gap-4"
        >
          {/* Minimal form */}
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
          <span className="text-xs text-muted-foreground/35 group-hover:text-muted-foreground/60 transition-colors duration-500">
            {icon === "audio" ? "Place your audio fragment" : "Introduce the subject"}
          </span>
          <span className="text-[10px] text-muted-foreground/20 tracking-wide">
            {icon === "audio" ? "MP3, WAV · max 10s" : "JPG, PNG"}
          </span>
        </motion.button>
      )}
    </div>
  );
}

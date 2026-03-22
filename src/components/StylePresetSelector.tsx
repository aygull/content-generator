import { stylePresets } from "@/data/mock";
import { motion } from "framer-motion";

interface Props {
  value: string;
  onChange: (id: string) => void;
}

export default function StylePresetSelector({ value, onChange }: Props) {
  return (
    <div>
      <label className="text-label block text-center mb-5">Visual direction</label>
      <div className="space-y-0 max-w-sm mx-auto">
        {stylePresets.map((preset) => {
          const isSelected = value === preset.id;
          return (
            <motion.button
              key={preset.id}
              type="button"
              whileTap={{ scale: 0.998 }}
              onClick={() => onChange(preset.id)}
              className={`w-full text-left flex items-center justify-between py-3.5 border-b border-border/40 transition-all duration-500 ${
                isSelected ? "opacity-100" : "opacity-30 hover:opacity-55"
              }`}
            >
              <span className={`text-sm font-display ${isSelected ? "text-foreground" : "text-foreground/70"}`}>
                {preset.name}
              </span>
              {isSelected && (
                <motion.div
                  layoutId="style-indicator"
                  className="w-1 h-1 rounded-full bg-copper shrink-0"
                  transition={{ duration: 0.35 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

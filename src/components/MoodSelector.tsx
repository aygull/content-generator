import { moodOptions } from "@/data/mock";
import { motion } from "framer-motion";

interface Props {
  value: string;
  onChange: (id: string) => void;
}

export default function MoodSelector({ value, onChange }: Props) {
  return (
    <div>
      <label className="text-label block text-center mb-5">Emotional register</label>
      <div className="flex flex-wrap justify-center gap-2">
        {moodOptions.map((mood) => {
          const isSelected = value === mood.id;
          return (
            <motion.button
              key={mood.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onChange(mood.id)}
              className={`px-5 py-2.5 text-xs tracking-wide transition-all duration-500 border ${
                isSelected
                  ? "border-foreground/20 text-foreground bg-foreground/[0.04]"
                  : "border-transparent text-foreground/30 hover:text-foreground/60"
              }`}
            >
              {mood.name}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

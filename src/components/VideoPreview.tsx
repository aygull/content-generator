import { Play, ArrowDown, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  outputUrl?: string;
  promptSummary: string;
  onRegenerate: () => void;
}

export default function VideoPreview({ outputUrl, promptSummary, onRegenerate }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="space-y-8"
    >
      {/* The piece — central hero */}
      <div className="relative aspect-video overflow-hidden surface-stone rounded-sm">
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-12 h-12 rounded-full border border-foreground/8 flex items-center justify-center transition-all duration-500 hover:border-foreground/20 hover:bg-foreground/[0.03]"
          >
            <Play className="w-3.5 h-3.5 text-foreground/40 ml-0.5" />
          </motion.button>
        </div>
      </div>

      {/* Direction */}
      <div className="text-center">
        <span className="text-label block mb-3">Visual Direction</span>
        <p className="text-sm text-foreground/30 text-body-refined max-w-md mx-auto">{promptSummary}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-center gap-4">
        <button onClick={onRegenerate} className="btn-secondary flex items-center gap-2">
          <RefreshCw className="w-3 h-3" />
          Regenerate
        </button>
        <button className="btn-primary flex items-center gap-2">
          <ArrowDown className="w-3 h-3" />
          Export
        </button>
      </div>
    </motion.div>
  );
}

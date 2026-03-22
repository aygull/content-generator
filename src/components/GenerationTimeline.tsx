import { JobStage } from "@/types";
import { motion } from "framer-motion";

const STAGES: { key: JobStage; label: string }[] = [
  { key: "analyzing", label: "Listening" },
  { key: "building_prompt", label: "Interpreting" },
  { key: "generating_video", label: "Shaping" },
  { key: "lip_sync", label: "Syncing" },
  { key: "finalizing", label: "Revealing" },
  { key: "completed", label: "Complete" },
];

function stageIndex(stage: JobStage): number {
  return STAGES.findIndex((s) => s.key === stage);
}

export default function GenerationTimeline({ currentStage }: { currentStage: JobStage }) {
  const currentIdx = stageIndex(currentStage);

  return (
    <div className="flex items-center gap-5">
      {STAGES.filter(s => s.key !== "completed").map((stage, idx) => {
        const isComplete = idx < currentIdx;
        const isCurrent = idx === currentIdx;

        return (
          <motion.div
            key={stage.key}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: idx * 0.06, duration: 0.5 }}
            className="flex flex-col items-center gap-2"
          >
            {isCurrent ? (
              <div className="w-2 h-2 rounded-full bg-copper animate-slow-breathe" />
            ) : isComplete ? (
              <div className="w-1 h-1 rounded-full bg-foreground/15" />
            ) : (
              <div className="w-1 h-1 rounded-full bg-border" />
            )}
            <span className={`text-[9px] tracking-[0.1em] uppercase transition-all duration-700 ${
              isCurrent ? "text-foreground/50" : isComplete ? "text-foreground/20" : "text-foreground/8"
            }`}>
              {stage.label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

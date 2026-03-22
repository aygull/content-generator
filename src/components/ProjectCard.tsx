import { Project } from "@/types";
import { Link } from "react-router-dom";
import { moodOptions } from "@/data/mock";

const moodDot: Record<string, string> = {
  melancholic: "bg-dusty-blue",
  powerful: "bg-burgundy",
  dreamy: "bg-pale-gold",
  intimate: "bg-copper",
  nocturnal: "bg-plum",
  ethereal: "bg-olive",
};

export default function ProjectCard({ project }: { project: Project }) {
  const mood = moodOptions.find((m) => m.id === project.mood);
  const isGenerating = project.status === "generating";

  return (
    <Link to={`/project/${project.id}`} className="block group">
      <div className="flex items-center gap-4 py-4 px-3 -mx-3 rounded-sm transition-all duration-500 hover:bg-foreground/[0.02]">
        {/* Mood dot */}
        <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${
          isGenerating ? "bg-copper animate-slow-breathe" : moodDot[project.mood] || "bg-foreground/10"
        } opacity-40`} />

        {/* Title */}
        <h3 className="text-display text-lg text-foreground/60 group-hover:text-foreground/85 transition-colors duration-500 flex-1 truncate">
          {project.title}
        </h3>

        {/* Mood label */}
        {mood && (
          <span className="text-[10px] tracking-[0.1em] uppercase text-foreground/20 hidden sm:block">
            {mood.name}
          </span>
        )}

        {/* Status */}
        <span className="text-label opacity-40 shrink-0">
          {isGenerating ? "Composing" : project.status === "completed" ? "Complete" : "Draft"}
        </span>
      </div>
    </Link>
  );
}

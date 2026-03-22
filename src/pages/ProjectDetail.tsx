import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchProject, fetchJobStatus, fetchProjectAssets, fetchProjectVersions, startGeneration } from "@/api/mock";
import { mockJobs } from "@/data/mock";
import Layout from "@/components/Layout";
import GenerationTimeline from "@/components/GenerationTimeline";
import VideoPreview from "@/components/VideoPreview";
import AssetLibrary from "@/components/AssetLibrary";
import VersionHistory from "@/components/VersionHistory";
import Waveform from "@/components/Waveform";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { stylePresets, moodOptions } from "@/data/mock";
import { useState } from "react";
import { toast } from "sonner";

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: project } = useQuery({
    queryKey: ["project", id],
    queryFn: () => fetchProject(id!),
    enabled: !!id,
  });

  const projectJob = mockJobs.find((j) => j.projectId === id);
  const [jobId, setJobId] = useState<string | undefined>(projectJob?.id);

  const { data: job } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => fetchJobStatus(jobId!),
    enabled: !!jobId,
    refetchInterval: (query) => {
      const j = query.state.data;
      return j && j.status === "running" ? 1500 : false;
    },
  });

  const { data: assets } = useQuery({
    queryKey: ["assets", id],
    queryFn: () => fetchProjectAssets(id!),
    enabled: !!id,
  });

  const { data: versions } = useQuery({
    queryKey: ["versions", id],
    queryFn: () => fetchProjectVersions(id!),
    enabled: !!id,
  });

  const style = stylePresets.find((s) => s.id === project?.stylePreset);
  const mood = moodOptions.find((m) => m.id === project?.mood);
  const isComplete = job?.status === "completed";

  const handleRegenerate = async () => {
    if (!id) return;
    const newJob = await startGeneration(id);
    setJobId(newJob.id);
    toast.success("Transformation re-initiated");
  };

  if (!project) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-copper animate-slow-breathe" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen flex flex-col items-center">
        {/* Back */}
        <div className="w-full max-w-2xl px-6 pt-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-muted-foreground/50 hover:text-foreground transition-colors duration-500"
          >
            <ArrowLeft className="w-3 h-3" />
            <span className="text-label">Stage</span>
          </button>
        </div>

        {/* ═══ Central Stage — Continuity with creation ═══ */}
        <div className="w-full max-w-2xl px-6 py-12 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-center"
          >
            <div className="flex items-center justify-center gap-4 mb-4">
              {mood && <span className="text-label">{mood.name}</span>}
              {style && <span className="text-label opacity-40">{style.name}</span>}
            </div>
            <h1 className="text-display text-[clamp(2rem,5vw,3.5rem)] text-foreground/70 mb-10">
              {project.title}
            </h1>

            {/* The waveform remains — continuity with creation */}
            <Waveform
              bars={100}
              variant="stage"
              active={isComplete}
              mood={project.mood}
              className="mb-10"
            />
          </motion.div>

          {/* Generation / Preview — center stage */}
          <div className="space-y-14">
            {job && !isComplete && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.7 }}
                className="flex justify-center"
              >
                <GenerationTimeline currentStage={job.stage} />
              </motion.div>
            )}

            {isComplete && job && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 1 }}
              >
                <VideoPreview
                  outputUrl={job.outputUrl}
                  promptSummary={job.promptSummary}
                  onRegenerate={handleRegenerate}
                />
              </motion.div>
            )}

            {project.lyrics && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.7 }}
                className="text-center max-w-md mx-auto"
              >
                <span className="text-label block mb-3">Context</span>
                <p className="text-sm text-foreground/20 text-display-italic leading-relaxed whitespace-pre-line">
                  {project.lyrics}
                </p>
              </motion.div>
            )}

            {/* Secondary panels */}
            <div className="grid gap-10 sm:grid-cols-2 pt-8 border-t border-border/40">
              {assets && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                >
                  <AssetLibrary assets={assets} />
                </motion.div>
              )}

              {versions && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                >
                  <VersionHistory versions={versions} />
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadAssetFile, generateWithFal } from "@/api/mock";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import BeatWaveform from "@/components/BeatWaveform";
import { motion, AnimatePresence } from "framer-motion";
import { FileUp, ImagePlus, X, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";

type ActivePanel = "audio" | "image" | null;

function InlineUploadPanel({
  type,
  file,
  url,
  onFileChange,
  onUrlChange,
  onClose,
}: {
  type: "audio" | "image";
  file: File | null;
  url: string;
  onFileChange: (f: File | null) => void;
  onUrlChange: (u: string) => void;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"file" | "url">("file");
  const accept = type === "audio" ? "audio/*" : "image/*";
  const hasValue = file || url.trim();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="w-72 rounded-xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-sm p-4"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] tracking-[0.14em] uppercase text-white/40">
          {type === "audio" ? "Audio source" : "Image source"}
        </span>
        <button onClick={onClose} className="text-white/20 hover:text-white/60 transition-colors duration-300">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {hasValue ? (
        <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/[0.04] border border-white/[0.06]">
          <span className="text-xs text-white/50 truncate flex-1 mr-2">{file ? file.name : url}</span>
          <button
            onClick={() => {
              onFileChange(null);
              onUrlChange("");
            }}
            className="text-white/20 hover:text-white/60 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <>
          <div className="flex gap-1 mb-3">
            <button
              onClick={() => setMode("file")}
              className={`text-[10px] px-3 py-1.5 rounded-md transition-colors duration-300 ${
                mode === "file" ? "text-white/70 bg-white/[0.08]" : "text-white/25 hover:text-white/45"
              }`}
            >
              Upload
            </button>
            <button
              onClick={() => setMode("url")}
              className={`text-[10px] px-3 py-1.5 rounded-md transition-colors duration-300 ${
                mode === "url" ? "text-white/70 bg-white/[0.08]" : "text-white/25 hover:text-white/45"
              }`}
            >
              URL
            </button>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => onFileChange(e.target.files?.[0] || null)}
          />

          {mode === "file" ? (
            <button
              onClick={() => inputRef.current?.click()}
              className="w-full py-5 border border-dashed border-white/[0.1] hover:border-white/[0.2] rounded-lg flex flex-col items-center gap-2 transition-all duration-500 group"
            >
              <span className="text-[11px] text-white/25 group-hover:text-white/50 transition-colors duration-500">
                {type === "audio" ? "Drop audio · MP3, WAV" : "Drop image · JPG, PNG"}
              </span>
            </button>
          ) : (
            <div className="relative">
              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/20" />
              <input
                type="url"
                value={url}
                onChange={(e) => onUrlChange(e.target.value)}
                placeholder={type === "audio" ? "https://…/audio.mp3" : "https://…/image.jpg"}
                className="w-full pl-9 pr-3 py-2.5 bg-transparent border border-white/[0.1] rounded-lg text-xs text-white/70 placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors duration-500"
              />
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}

export default function Dashboard() {
  const queryClient = useQueryClient();

  const { data: projects, isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [resultVideoUrl, setResultVideoUrl] = useState<string | null>(null);

  const generateMutation = useMutation({
    mutationFn: async () => {
      const hasAudio = audioFile || audioUrl.trim();
      const hasImage = imageFile || imageUrl.trim();
      if (!hasAudio || !hasImage) throw new Error("Both audio and image are required");

      const [resolvedAudioUrl, resolvedImageUrl] = await Promise.all([
        audioFile ? uploadAssetFile(audioFile, "audio") : Promise.resolve(audioUrl.trim()),
        imageFile ? uploadAssetFile(imageFile, "images") : Promise.resolve(imageUrl.trim()),
      ]);

      // Create project in database immediately as "generating"
      const { data: project, error: insertError } = await supabase
        .from("projects")
        .insert({ title: "Untitled", status: "generating", image_url: resolvedImageUrl, audio_url: resolvedAudioUrl })
        .select()
        .single();
      if (insertError) throw insertError;

      return { project, resolvedImageUrl, resolvedAudioUrl };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Generating… this may take a few minutes");
      setAudioFile(null);
      setAudioUrl("");
      setImageFile(null);
      setImageUrl("");
      setActivePanel(null);

      // Fire fal.ai in background, update DB when done
      generateWithFal(data.resolvedImageUrl, data.resolvedAudioUrl)
        .then(async (result) => {
          console.log("[fal.ai] Full response:", JSON.stringify(result, null, 2));
          const videoUrl = extractVideoUrl(result);
          console.log("[fal.ai] Extracted video URL:", videoUrl);
          await supabase
            .from("projects")
            .update({ status: "completed", result_video_url: videoUrl, result_raw: JSON.parse(JSON.stringify(result)) })
            .eq("id", data.project.id);
          queryClient.invalidateQueries({ queryKey: ["projects"] });
          if (videoUrl) setResultVideoUrl(videoUrl);
          toast.success("Video ready!");
        })
        .catch(async (err) => {
          await supabase.from("projects").update({ status: "failed" }).eq("id", data.project.id);
          queryClient.invalidateQueries({ queryKey: ["projects"] });
          toast.error(err.message || "Generation failed");
        });
    },
    onError: (error) => toast.error(error.message || "Something went wrong"),
  });

  function extractVideoUrl(obj: unknown): string | null {
    if (!obj || typeof obj !== "object") return null;
    const record = obj as Record<string, unknown>;
    if (typeof record.video_url === "string") return record.video_url;
    if (typeof record.video === "string") return record.video;
    if (typeof record.url === "string" && (record.url as string).match(/\.(mp4|webm|mov)/i))
      return record.url as string;
    if (
      record.video &&
      typeof record.video === "object" &&
      typeof (record.video as Record<string, unknown>).url === "string"
    )
      return (record.video as Record<string, unknown>).url as string;
    if (record.output && typeof record.output === "object") return extractVideoUrl(record.output);
    if (record.data && typeof record.data === "object") return extractVideoUrl(record.data);
    for (const val of Object.values(record)) {
      if (typeof val === "string" && val.match(/^https?:\/\/.+\.(mp4|webm|mov)/i)) return val;
      if (typeof val === "object") {
        const found = extractVideoUrl(val);
        if (found) return found;
      }
    }
    return null;
  }

  const hasAudio = audioFile || audioUrl.trim();
  const hasImage = imageFile || imageUrl.trim();
  const canGenerate = hasAudio && hasImage && !generateMutation.isPending;

  return (
    <Layout>
      {/* ═══ Full dark hero — stable layout ═══ */}
      <section className="relative flex flex-col items-center justify-center min-h-[80vh] px-6 pt-12">
        {/* Heading */}
        <h1
          className="text-white/90 text-3xl sm:text-4xl font-bold mb-12 text-center"
          style={{ fontFamily: "'DM Sans', system-ui, sans-serif", lineHeight: 1.2 }}
        >
          Let's create your next video hit
        </h1>

        {/* Waveform — centered, stable position */}
        <div className="w-full max-w-3xl my-5">
          <BeatWaveform bars={140} className="w-full" />
        </div>

        {/* Icon buttons + inline panels — fixed height container to prevent jumping */}
        <div className="mt-14 flex flex-col items-center gap-4 min-h-[280px]">
          <div className="flex items-center gap-5">
            {/* Audio button */}
            <button
              onClick={() => setActivePanel(activePanel === "audio" ? null : "audio")}
              className="group flex flex-col items-center gap-2.5 transition-all duration-500"
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all duration-500 group-active:scale-95 ${
                  activePanel === "audio" || hasAudio
                    ? "border-white/20 bg-white/[0.08]"
                    : "border-white/10 bg-white/[0.04] group-hover:bg-white/[0.08] group-hover:border-white/20"
                }`}
              >
                <FileUp
                  className={`w-5 h-5 transition-colors duration-500 ${
                    hasAudio ? "text-white/80" : "text-white/50 group-hover:text-white/80"
                  }`}
                />
              </div>
              <span className="text-[10px] tracking-[0.12em] uppercase text-white/30 group-hover:text-white/60 transition-colors duration-500">
                Audio
              </span>
            </button>

            <div className="w-px h-8 bg-white/[0.06]" />

            {/* Image button */}
            <button
              onClick={() => setActivePanel(activePanel === "image" ? null : "image")}
              className="group flex flex-col items-center gap-2.5 transition-all duration-500"
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all duration-500 group-active:scale-95 ${
                  activePanel === "image" || hasImage
                    ? "border-white/20 bg-white/[0.08]"
                    : "border-white/10 bg-white/[0.04] group-hover:bg-white/[0.08] group-hover:border-white/20"
                }`}
              >
                <ImagePlus
                  className={`w-5 h-5 transition-colors duration-500 ${
                    hasImage ? "text-white/80" : "text-white/50 group-hover:text-white/80"
                  }`}
                />
              </div>
              <span className="text-[10px] tracking-[0.12em] uppercase text-white/30 group-hover:text-white/60 transition-colors duration-500">
                Image
              </span>
            </button>
          </div>

          {/* Inline dropdown panels */}
          <AnimatePresence mode="wait">
            {activePanel === "audio" && (
              <InlineUploadPanel
                key="audio"
                type="audio"
                file={audioFile}
                url={audioUrl}
                onFileChange={setAudioFile}
                onUrlChange={setAudioUrl}
                onClose={() => setActivePanel(null)}
              />
            )}
            {activePanel === "image" && (
              <InlineUploadPanel
                key="image"
                type="image"
                file={imageFile}
                url={imageUrl}
                onFileChange={setImageFile}
                onUrlChange={setImageUrl}
                onClose={() => setActivePanel(null)}
              />
            )}
          </AnimatePresence>

          {/* Create button — always visible, spans full width of icon row */}
          <button
            onClick={() => generateMutation.mutate()}
            disabled={!canGenerate}
            className="w-[calc(2*3.5rem+1.25rem+1px)] py-3.5 text-[11px] font-medium tracking-widest uppercase rounded-xl border transition-all duration-500 active:scale-[0.97] disabled:opacity-20 disabled:cursor-not-allowed border-white/10 bg-white/[0.06] text-white/60 hover:bg-white/[0.12] hover:text-white hover:border-white/20"
            style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
          >
            {generateMutation.isPending ? "Creating…" : "Create"}
          </button>

          {/* Result video */}
          <AnimatePresence>
            {resultVideoUrl && (
              <motion.div
                initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-lg"
              >
                <div className="relative rounded-xl overflow-hidden border border-white/[0.08] bg-black">
                  <video src={resultVideoUrl} controls autoPlay className="w-full" style={{ maxHeight: "360px" }} />
                  <button
                    onClick={() => setResultVideoUrl(null)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/60 backdrop-blur-sm flex items-center justify-center text-white/40 hover:text-white/80 transition-colors duration-300"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ═══ Works Archive (on same dark bg) ═══ */}
      <section className="px-6 sm:px-16 pb-32 pt-16" style={{ background: "hsl(0 0% 5%)" }}>
        <div className="max-w-xl mx-auto">
          <div className="flex items-baseline justify-between mb-10">
            <span className="text-[9px] font-medium tracking-[0.2em] uppercase text-white/30">Recent works</span>
            <span className="text-[9px] font-medium tracking-[0.2em] uppercase text-white/15">
              {projects?.length || 0}
            </span>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-white/[0.03] animate-pulse rounded-sm" />
              ))}
            </div>
          ) : projects && projects.length > 0 ? (
            <div className="space-y-6">
              {projects.map((project, idx) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.3 + idx * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  {project.result_video_url ? (
                    <div className="rounded-xl overflow-hidden border border-white/[0.08] bg-black">
                      <video
                        src={project.result_video_url}
                        controls
                        className="w-full"
                        style={{ maxHeight: "400px" }}
                      />
                    </div>
                  ) : project.status === "generating" ? (
                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-8 flex flex-col items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white/10 border-t-pink-400/60 rounded-full animate-spin" />
                      <span className="text-xs text-white/30">Generating video…</span>
                    </div>
                  ) : project.status === "failed" ? (
                    <div className="rounded-xl border border-red-500/10 bg-red-500/[0.03] p-6 text-center">
                      <span className="text-xs text-red-400/50">Generation failed</span>
                    </div>
                  ) : null}
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-20 text-center">
              <p
                className="font-display text-xl text-white/15 mb-3"
                style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
              >
                No pieces yet
              </p>
              <p
                className="text-sm text-white/25"
                style={{ fontFamily: "'DM Sans', system-ui, sans-serif", fontWeight: 300 }}
              >
                Upload your first audio and image above to begin.
              </p>
            </motion.div>
          )}
        </div>
      </section>
    </Layout>
  );
}

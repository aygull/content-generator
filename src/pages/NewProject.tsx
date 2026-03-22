import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProject, uploadAssetFile, generateWithFal } from "@/api/mock";
import Waveform from "@/components/Waveform";
import MoodSelector from "@/components/MoodSelector";
import StylePresetSelector from "@/components/StylePresetSelector";
import AssetUpload from "@/components/AssetUpload";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const STAGES = [
  { id: 0, name: "Sound" },
  { id: 1, name: "Presence" },
  { id: 2, name: "Context" },
  { id: 3, name: "Atmosphere" },
  { id: 4, name: "Reveal" },
];

export default function NewProject() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(0);
  const [title, setTitle] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [lyrics, setLyrics] = useState("");
  const [stylePreset, setStylePreset] = useState("cinematic-neon");
  const [mood, setMood] = useState("melancholic");

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!audioFile || !imageFile) {
        throw new Error("Both an audio file and an image are required");
      }

      // Upload files to storage and get public URLs
      const [audioUrl, imageUrl] = await Promise.all([
        uploadAssetFile(audioFile, "audio"),
        uploadAssetFile(imageFile, "images"),
      ]);

      // Create project record
      const project = await createProject({
        title: title || "Untitled",
        stylePreset,
        mood,
        lyrics: lyrics || undefined,
      });

      // Call fal.ai via Supabase edge function
      const result = await generateWithFal(imageUrl, audioUrl);
      console.log("[fal.ai] Result:", JSON.stringify(result, null, 2));
      return { project, result };
    },
    onSuccess: ({ project }) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Transformation initiated");
      navigate(`/project/${project.id}`);
    },
    onError: (error) => {
      toast.error(error.message || "Something went wrong");
    },
  });

  const next = () => setStep((s) => Math.min(s + 1, 4));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Minimal header */}
      <div className="flex items-center justify-between px-6 sm:px-10 py-5">
        <Link
          to="/"
          className="text-display text-base text-foreground/50 tracking-tight hover:text-foreground transition-colors duration-500"
        >
          The Salon
        </Link>
        <button onClick={() => navigate(-1)} className="btn-ghost">
          Close
        </button>
      </div>

      {/* ═══ Central Composition Stage ═══ */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className="w-full max-w-lg">
          {/* Stage indicator — thin lines */}
          <div className="flex items-center justify-center gap-2 mb-3">
            {STAGES.map((s, i) => (
              <div
                key={s.id}
                className={`h-[1px] transition-all duration-700 ${
                  i <= step ? "w-8 bg-foreground/20" : "w-6 bg-border/60"
                }`}
              />
            ))}
          </div>
          <div className="text-center mb-10">
            <span className="text-label text-[9px] tracking-[0.2em]">{STAGES[step].name}</span>
          </div>

          {/* ═══ The Waveform Spine — always present ═══ */}
          <div className="mb-14">
            <Waveform bars={100} variant="stage" active={!!audioFile || step > 0} mood={mood} className="w-full" />
          </div>

          {/* Step content — orbits the waveform */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8"
            >
              {step === 0 && (
                <>
                  <div className="text-center">
                    <h2 className="text-display text-3xl text-foreground/70 mb-2">Place the voice</h2>
                    <p className="text-body-refined text-muted-foreground/50 text-sm max-w-[28ch] mx-auto">
                      The source material. A vocal fragment or instrumental seed.
                    </p>
                  </div>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Name this piece"
                    className="w-full px-0 py-3 bg-transparent border-0 border-b border-border/60 text-foreground text-center text-lg placeholder:text-foreground/10 focus:outline-none focus:border-foreground/20 transition-colors duration-700 font-display"
                  />
                  <AssetUpload
                    label="Audio fragment"
                    accept="audio/*"
                    icon="audio"
                    file={audioFile}
                    onFileChange={setAudioFile}
                  />
                </>
              )}

              {step === 1 && (
                <>
                  <div className="text-center">
                    <h2 className="text-display text-3xl text-foreground/70 mb-2">Introduce the subject</h2>
                    <p className="text-body-refined text-muted-foreground/50 text-sm max-w-[28ch] mx-auto">
                      A reference image — the presence that inhabits the piece.
                    </p>
                  </div>
                  <AssetUpload
                    label="Reference image"
                    accept="image/*"
                    icon="image"
                    file={imageFile}
                    onFileChange={setImageFile}
                  />
                </>
              )}

              {step === 2 && (
                <>
                  <div className="text-center">
                    <h2 className="text-display text-3xl text-foreground/70 mb-2">Shape the context</h2>
                    <p className="text-body-refined text-muted-foreground/50 text-sm max-w-[28ch] mx-auto">
                      Lyrics, script, or narrative direction.
                    </p>
                  </div>
                  <textarea
                    value={lyrics}
                    onChange={(e) => setLyrics(e.target.value)}
                    placeholder="The words that shape the visual direction..."
                    rows={4}
                    className="w-full px-0 py-3 bg-transparent border-0 border-b border-border/60 text-foreground text-center text-sm placeholder:text-foreground/10 focus:outline-none focus:border-foreground/20 transition-colors duration-700 resize-none leading-relaxed text-display-italic"
                  />
                </>
              )}

              {step === 3 && (
                <>
                  <div className="text-center mb-4">
                    <h2 className="text-display text-3xl text-foreground/70 mb-2">Choose the register</h2>
                    <p className="text-body-refined text-muted-foreground/50 text-sm max-w-[28ch] mx-auto">
                      Emotional tone and visual direction.
                    </p>
                  </div>
                  <div className="space-y-10">
                    <MoodSelector value={mood} onChange={setMood} />
                    <StylePresetSelector value={stylePreset} onChange={setStylePreset} />
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <div className="text-center mb-6">
                    <h2 className="text-display text-3xl text-foreground/70 mb-2">Prepare the reveal</h2>
                    <p className="text-body-refined text-muted-foreground/50 text-sm max-w-[24ch] mx-auto">
                      Review the composition, then initiate.
                    </p>
                  </div>
                  <div className="space-y-3 max-w-sm mx-auto">
                    {[
                      ["Title", title || "Untitled"],
                      ["Sound", audioFile?.name || "—"],
                      ["Presence", imageFile?.name || "—"],
                      ["Register", mood.charAt(0).toUpperCase() + mood.slice(1)],
                      ["Direction", stylePreset.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())],
                    ].map(([label, value]) => (
                      <div key={label} className="flex items-center justify-between py-2.5 border-b border-border/30">
                        <span className="text-label">{label}</span>
                        <span className="text-sm text-foreground/40">{value}</span>
                      </div>
                    ))}
                    {lyrics && (
                      <div className="pt-2 text-center">
                        <p className="text-sm text-foreground/20 text-display-italic line-clamp-2 leading-relaxed">
                          {lyrics}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-16">
            {step > 0 ? (
              <button onClick={prev} className="btn-secondary flex items-center gap-2">
                <ArrowLeft className="w-3 h-3" />
                Back
              </button>
            ) : (
              <button onClick={() => navigate(-1)} className="btn-secondary flex items-center gap-2">
                <ArrowLeft className="w-3 h-3" />
                Exit
              </button>
            )}
            {step < 4 ? (
              <button onClick={next} className="btn-primary flex items-center gap-3">
                Continue
                <ArrowRight className="w-3 h-3" />
              </button>
            ) : (
              <button
                onClick={() => createMutation.mutate()}
                disabled={createMutation.isPending}
                className="btn-primary flex items-center gap-3 disabled:opacity-30"
              >
                {createMutation.isPending ? "Initiating..." : "Reveal"}
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

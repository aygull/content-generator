import { Project, Asset, GenerationJob, StylePreset, OutputVersion, MoodOption, User } from "@/types";

export const mockUser: User = {
  id: "u1",
  email: "artist@studio.io",
  name: "Jordan Rivera",
};

export const stylePresets: StylePreset[] = [
  {
    id: "cinematic-neon",
    name: "Cinematic Neon",
    description: "Dramatic chiaroscuro with selective color bleeds",
    gradient: "from-burgundy/10 to-dusty-blue/5",
  },
  {
    id: "dream-haze",
    name: "Dream Haze",
    description: "Diffused light, soft grain, suspended time",
    gradient: "from-pale-gold/10 to-copper/5",
  },
  {
    id: "dark-performance",
    name: "Dark Performance",
    description: "Single-source light carving through shadow",
    gradient: "from-burgundy/10 to-background",
  },
  {
    id: "chrome-future",
    name: "Chrome Future",
    description: "Reflective surfaces, cold precision, stillness",
    gradient: "from-dusty-blue/10 to-olive/5",
  },
  {
    id: "midnight-minimal",
    name: "Midnight Minimal",
    description: "Near-absence of light. Maximum restraint",
    gradient: "from-plum/8 to-background",
  },
  {
    id: "velvet-spotlight",
    name: "Velvet Spotlight",
    description: "Warm intimacy, rich depth, tactile closeness",
    gradient: "from-copper/10 to-burgundy/5",
  },
];

export const moodOptions: MoodOption[] = [
  { id: "melancholic", name: "Melancholic", emoji: "" },
  { id: "powerful", name: "Powerful", emoji: "" },
  { id: "dreamy", name: "Dreamy", emoji: "" },
  { id: "intimate", name: "Intimate", emoji: "" },
  { id: "nocturnal", name: "Nocturnal", emoji: "" },
  { id: "ethereal", name: "Ethereal", emoji: "" },
];

export const mockProjects: Project[] = [];

export const mockAssets: Asset[] = [
  { id: "a1", projectId: "p1", type: "audio", url: "/mock/audio.mp3", name: "midnight-echoes.mp3", metadata: { duration: "10s" } },
  { id: "a2", projectId: "p1", type: "image", url: "/placeholder.svg", name: "artist-reference.jpg", metadata: { dimensions: "1024×1024" } },
  { id: "a3", projectId: "p1", type: "video", url: "/mock/output.mp4", name: "final-output-v2.mp4", metadata: { duration: "10s" } },
  { id: "a4", projectId: "p2", type: "audio", url: "/mock/audio2.mp3", name: "rise-above.mp3", metadata: { duration: "10s" } },
  { id: "a5", projectId: "p2", type: "image", url: "/placeholder.svg", name: "stage-ref.jpg" },
];

export const mockJobs: GenerationJob[] = [
  {
    id: "j1",
    projectId: "p1",
    status: "completed",
    stage: "completed",
    provider: "runway-gen4",
    promptSummary: "Close-up portrait in warm diffused light. Melancholic gaze held steady. Camera drifts slowly. Selective color grading — copper tones bleeding into dusty blue at the edges.",
    outputUrl: "/mock/output.mp4",
    createdAt: "2026-03-19T14:35:00Z",
  },
  {
    id: "j2",
    projectId: "p2",
    status: "running",
    stage: "generating_video",
    provider: "runway-gen4",
    promptSummary: "Artist on stage. Single warm spotlight. Powerful energy. Sharp cuts on beat. Light falloff into shadow.",
    createdAt: "2026-03-20T09:20:00Z",
  },
];

export const mockVersions: OutputVersion[] = [
  {
    id: "v1",
    projectId: "p1",
    label: "First take — raw generation",
    createdAt: "2026-03-19T14:45:00Z",
    videoUrl: "/mock/output-v1.mp4",
  },
  {
    id: "v2",
    projectId: "p1",
    label: "Refined — lip sync + color grade",
    createdAt: "2026-03-19T15:10:00Z",
    videoUrl: "/mock/output-v2.mp4",
  },
];

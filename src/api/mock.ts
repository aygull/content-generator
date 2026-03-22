import { Project, GenerationJob, Asset, OutputVersion, JobStage } from "@/types";
import { mockProjects, mockJobs, mockAssets, mockVersions } from "@/data/mock";
import { supabase } from "@/integrations/supabase/client";


// Simulated API delay
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

let projects = [...mockProjects];
let jobs = [...mockJobs];
let assets = [...mockAssets];
let versions = [...mockVersions];
let nextId = 100;

export async function fetchProjects(): Promise<Project[]> {
  await delay(300);
  return [...projects].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function fetchProject(id: string): Promise<Project | undefined> {
  await delay(200);
  return projects.find((p) => p.id === id);
}

export async function createProject(data: {
  title: string;
  stylePreset: string;
  mood: string;
  lyrics?: string;
}): Promise<Project> {
  await delay(400);
  const project: Project = {
    id: `p${nextId++}`,
    userId: "u1",
    title: data.title,
    status: "draft",
    createdAt: new Date().toISOString(),
    stylePreset: data.stylePreset,
    mood: data.mood,
    lyrics: data.lyrics,
  };
  projects.unshift(project);
  return project;
}

export async function startGeneration(projectId: string): Promise<GenerationJob> {
  await delay(300);
  const project = projects.find((p) => p.id === projectId);
  if (project) project.status = "generating";

  const job: GenerationJob = {
    id: `j${nextId++}`,
    projectId,
    status: "running",
    stage: "analyzing",
    provider: "fal-ai",
    promptSummary: "Generating context-aware visual prompt based on audio analysis, lyrics, and artist reference image...",
    createdAt: new Date().toISOString(),
  };
  jobs.push(job);
  return job;
}

const STAGES: JobStage[] = ["analyzing", "building_prompt", "generating_video", "lip_sync", "finalizing", "completed"];

export async function fetchJobStatus(jobId: string): Promise<GenerationJob | undefined> {
  await delay(200);
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return undefined;

  // Simulate progression
  if (job.status === "running") {
    const currentIdx = STAGES.indexOf(job.stage);
    if (currentIdx < STAGES.length - 1) {
      job.stage = STAGES[currentIdx + 1];
      if (job.stage === "completed") {
        job.status = "completed";
        job.outputUrl = "/mock/output.mp4";
        job.promptSummary = "Artist performing in a cinematic neon-lit environment. Close-up with depth-of-field effects. Lip-synced to uploaded audio. Mood: reflective and powerful.";
        const project = projects.find((p) => p.id === job.projectId);
        if (project) project.status = "completed";
      }
    }
  }
  return { ...job };
}

export async function fetchProjectAssets(projectId: string): Promise<Asset[]> {
  await delay(200);
  return assets.filter((a) => a.projectId === projectId);
}

export async function fetchProjectVersions(projectId: string): Promise<OutputVersion[]> {
  await delay(200);
  return versions.filter((v) => v.projectId === projectId);
}

/**
 * Upload a file to Supabase Storage and return a public URL.
 */
export async function uploadAssetFile(file: File, folder: string): Promise<string> {
  const ext = file.name.split(".").pop() || "bin";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from("project-assets")
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) throw new Error(`Upload failed: ${error.message}`);

  const { data } = supabase.storage.from("project-assets").getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Call the fal.ai workflow via the edge function.
 * Pass public URLs for the image and audio.
 */
export async function generateWithFal(imageUrl: string, audioUrl: string): Promise<unknown> {
  const { data, error } = await supabase.functions.invoke("fal-generate", {
    body: { image_url: imageUrl, audio_url: audioUrl },
  });

  if (error) {
    throw new Error(`fal-generate failed: ${error.message}`);
  }

  return data;
}

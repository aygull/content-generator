export interface User {
  id: string;
  email: string;
  name: string;
}

export type ProjectStatus = "draft" | "generating" | "completed" | "failed";
export type AssetType = "audio" | "image" | "video" | "text";
export type JobStage = "analyzing" | "building_prompt" | "generating_video" | "lip_sync" | "finalizing" | "completed" | "failed";
export type JobStatus = "pending" | "running" | "completed" | "failed";

export interface Project {
  id: string;
  userId: string;
  title: string;
  status: ProjectStatus;
  createdAt: string;
  stylePreset: string;
  mood: string;
  lyrics?: string;
}

export interface Asset {
  id: string;
  projectId: string;
  type: AssetType;
  url: string;
  name: string;
  metadata?: Record<string, string>;
}

export interface GenerationJob {
  id: string;
  projectId: string;
  status: JobStatus;
  stage: JobStage;
  provider: string;
  promptSummary: string;
  outputUrl?: string;
  createdAt: string;
}

export interface StylePreset {
  id: string;
  name: string;
  description: string;
  gradient: string;
}

export interface OutputVersion {
  id: string;
  projectId: string;
  label: string;
  createdAt: string;
  videoUrl: string;
}

export interface MoodOption {
  id: string;
  name: string;
  emoji: string;
}

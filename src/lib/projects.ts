import type { Language, PromptValues, Role } from "@/data/catalog";

export const PROJECTS_STORAGE_KEY = "xuxaai-projects";

export type PromptProject = {
  id: string;
  kind: "prompt";
  title: string;
  createdAt: string;
  language: Language;
  role: Role;
  values: PromptValues;
  prompt: string;
};

export type WorkflowProject = {
  id: string;
  kind: "workflow";
  title: string;
  createdAt: string;
  language: Language;
  role: Role;
  description: string;
};

export type SavedProject = PromptProject | WorkflowProject;

export function isSavedProject(value: unknown): value is SavedProject {
  if (!value || typeof value !== "object") {
    return false;
  }

  const project = value as Partial<SavedProject>;

  return (
    typeof project.id === "string" &&
    (project.kind === "prompt" || project.kind === "workflow") &&
    typeof project.title === "string" &&
    typeof project.createdAt === "string" &&
    typeof project.language === "string" &&
    typeof project.role === "string"
  );
}

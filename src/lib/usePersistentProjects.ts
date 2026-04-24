"use client";

import { useEffect, useRef, useState } from "react";
import {
  isSavedProject,
  PROJECTS_STORAGE_KEY,
  type SavedProject,
} from "@/lib/projects";

export function usePersistentProjects() {
  const [projects, setProjects] = useState<SavedProject[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }

    try {
      const stored = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
      const parsed = stored ? (JSON.parse(stored) as unknown) : [];
      return Array.isArray(parsed) ? parsed.filter(isSavedProject) : [];
    } catch {
      return [];
    }
  });
  const skipFirstPersist = useRef(true);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (skipFirstPersist.current) {
      skipFirstPersist.current = false;
      return;
    }

    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  function saveProject(project: SavedProject) {
    setProjects((current) => [project, ...current]);
  }

  function deleteProject(projectId: string) {
    setProjects((current) => current.filter((project) => project.id !== projectId));
  }

  function updateProject(projectId: string, nextProject: SavedProject) {
    setProjects((current) =>
      current.map((project) => (project.id === projectId ? nextProject : project)),
    );
  }

  return {
    projects,
    saveProject,
    deleteProject,
    updateProject,
  };
}

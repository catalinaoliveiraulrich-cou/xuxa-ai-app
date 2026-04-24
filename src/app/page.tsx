"use client";

import { useEffect, useMemo, useState } from "react";
import { FormField } from "@/components/FormField";
import { LanguageSelector } from "@/components/LanguageSelector";
import { ProjectCard } from "@/components/ProjectCard";
import { RoleSelector } from "@/components/RoleSelector";
import { TextAreaInput } from "@/components/TextAreaInput";
import { WorkflowCard } from "@/components/WorkflowCard";
import {
  emptyPromptValues,
  languageOptions,
  promptFieldOrder,
  roleOrder,
  samplePrompts,
  uiTranslations,
  type PromptField,
  type Role,
} from "@/data/catalog";
import { workflowSuggestions } from "@/data/workflows";
import { buildStructuredPrompt } from "@/lib/prompt";
import { type SavedProject } from "@/lib/projects";
import { usePersistentLanguage } from "@/lib/usePersistentLanguage";
import { usePersistentProjects } from "@/lib/usePersistentProjects";

type ActiveTab = "workspace" | "projects";

export default function Home() {
  const [language, setLanguage] = usePersistentLanguage();
  const [role, setRole] = useState<Role>("student");
  const [copied, setCopied] = useState(false);
  const [savedPrompt, setSavedPrompt] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("workspace");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [draftProjectTitle, setDraftProjectTitle] = useState("");
  const [draftWorkflowDescription, setDraftWorkflowDescription] = useState("");
  const [values, setValues] = useState(emptyPromptValues);
  const { projects, saveProject, deleteProject, updateProject } = usePersistentProjects();

  useEffect(() => {
    if (!copied && !savedPrompt) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setCopied(false);
      setSavedPrompt(false);
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [copied, savedPrompt]);

  const translation = uiTranslations[language];

  const roleOptions = useMemo(
    () =>
      roleOrder.map((roleValue) => ({
        value: roleValue,
        label: translation.roles[roleValue],
      })),
    [translation.roles],
  );

  const prompt = useMemo(
    () =>
      buildStructuredPrompt({
        language,
        role,
        roleLabel: translation.roles[role],
        translation,
        values,
      }),
    [language, role, translation, values],
  );

  const workflows = workflowSuggestions[language][role];

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) ?? null,
    [projects, selectedProjectId],
  );

  const promptProjects = projects.filter((project) => project.kind === "prompt");
  const workflowProjects = projects.filter((project) => project.kind === "workflow");

  function updateValue(field: PromptField, nextValue: string) {
    setValues((current) => ({
      ...current,
      [field]: nextValue,
    }));
  }

  async function handleCopy() {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
    } catch {
      return;
    }
  }

  function savePromptProject() {
    const titleSource = values.instructions || values.context || translation.generatedPromptTitle;
    const title = titleSource.slice(0, 60).trim() || translation.generatedPromptTitle;
    const nextProject = {
      id: editingProjectId ?? crypto.randomUUID(),
      kind: "prompt",
      title,
      createdAt: new Date().toISOString(),
      language,
      role,
      values,
      prompt,
    } as const;

    if (editingProjectId) {
      updateProject(editingProjectId, nextProject);
      setSelectedProjectId(editingProjectId);
      setEditingProjectId(null);
    } else {
      saveProject(nextProject);
      setSelectedProjectId(nextProject.id);
    }

    setSavedPrompt(true);
    setActiveTab("projects");
  }

  function saveWorkflowProject(title: string, description: string) {
    const nextProject = {
      id: crypto.randomUUID(),
      kind: "workflow",
      title,
      createdAt: new Date().toISOString(),
      language,
      role,
      description,
    } as const;

    saveProject(nextProject);

    setSelectedProjectId(nextProject.id);
    setActiveTab("projects");
  }

  function formatProjectDate(createdAt: string) {
    return new Intl.DateTimeFormat(language, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(createdAt));
  }

  function viewProject(project: SavedProject) {
    setSelectedProjectId(project.id);
    setEditingProjectId(null);
    setDraftProjectTitle(project.title);
    setDraftWorkflowDescription(project.kind === "workflow" ? project.description : "");
    setActiveTab("projects");

    if (project.kind === "prompt") {
      setLanguage(project.language);
      setRole(project.role);
      setValues(project.values);
    }
  }

  function startRename(project: SavedProject) {
    setSelectedProjectId(project.id);
    setEditingProjectId(null);
    setDraftProjectTitle(project.title);
    setDraftWorkflowDescription(project.kind === "workflow" ? project.description : "");
  }

  function saveRename(project: SavedProject) {
    const nextTitle = draftProjectTitle.trim() || project.title;
    const nextProject =
      project.kind === "prompt"
        ? { ...project, title: nextTitle }
        : { ...project, title: nextTitle, description: draftWorkflowDescription.trim() || project.description };

    updateProject(project.id, nextProject);
    setSelectedProjectId(project.id);
  }

  function startPromptEdit(project: Extract<SavedProject, { kind: "prompt" }>) {
    setLanguage(project.language);
    setRole(project.role);
    setValues(project.values);
    setEditingProjectId(project.id);
    setSelectedProjectId(project.id);
    setActiveTab("workspace");
  }

  function saveWorkflowEdits(project: Extract<SavedProject, { kind: "workflow" }>) {
    const nextProject = {
      ...project,
      title: draftProjectTitle.trim() || project.title,
      description: draftWorkflowDescription.trim() || project.description,
    };

    updateProject(project.id, nextProject);
    setSelectedProjectId(project.id);
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="w-full rounded-[34px] border border-white/70 bg-white/80 p-5 shadow-[0_32px_120px_-60px_rgba(15,23,42,0.5)] backdrop-blur sm:p-8">
        <header className="border-b border-slate-200 pb-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <span className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-700">
                {translation.appName}
              </span>
              <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                {translation.headline}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
                {translation.subheadline}
              </p>
            </div>
            <LanguageSelector
              label={translation.languageSelector}
              value={language}
              options={languageOptions}
              onChange={setLanguage}
            />
          </div>
        </header>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("workspace")}
            className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
              activeTab === "workspace"
                ? "bg-slate-950 text-white shadow-lg shadow-slate-900/15"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {translation.workspaceTab}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("projects")}
            className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
              activeTab === "projects"
                ? "bg-slate-950 text-white shadow-lg shadow-slate-900/15"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {translation.projectsTab}
          </button>
        </div>

        {activeTab === "workspace" ? (
          <section className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1.04fr)_minmax(320px,0.96fr)]">
            <div className="space-y-6">
              <RoleSelector
                label={translation.roleSelector}
                description={translation.roleDescription}
                value={role}
                options={roleOptions}
                onChange={setRole}
              />

              <section className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold text-slate-950">
                    {translation.builderTitle}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    {translation.builderDescription}
                  </p>
                </div>

                <div className="grid gap-5">
                  {promptFieldOrder.map((field) => (
                    <FormField key={field} label={translation.formLabels[field]} htmlFor={field}>
                      <TextAreaInput
                        id={field}
                        name={field}
                        value={values[field]}
                        placeholder={translation.formPlaceholders[field]}
                        rows={field === "instructions" ? 5 : 4}
                        onChange={(nextValue) => updateValue(field, nextValue)}
                      />
                    </FormField>
                  ))}
                </div>
              </section>

              <section className="rounded-[28px] border border-slate-200 bg-white p-6">
                <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-950">
                      {translation.generatedPromptTitle}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {translation.generatedPromptDescription}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={savePromptProject}
                      className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                    >
                      {savedPrompt ? translation.saved : translation.savePrompt}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                      {copied ? translation.copied : translation.copy}
                    </button>
                  </div>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap rounded-[24px] bg-slate-950 p-5 text-sm leading-7 text-slate-100">
                  {prompt}
                </pre>
              </section>
            </div>

            <aside className="space-y-6">
              <section className="rounded-[28px] border border-slate-200 bg-cyan-50 p-6">
                <h2 className="text-2xl font-semibold text-slate-950">
                  {translation.samplePromptTitle}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {translation.samplePromptDescription}
                </p>
                <p className="mt-4 text-base leading-7 text-slate-700">
                  {samplePrompts[language]}
                </p>
              </section>

              <section className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-950">
                      {translation.workflowTitle}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {translation.workflowDescription}
                    </p>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                    {translation.saveWorkflowHint}
                  </span>
                </div>
                <div className="mt-6 grid gap-4">
                  {workflows.map((workflow) => (
                    <WorkflowCard
                      key={workflow.title}
                      title={workflow.title}
                      description={workflow.description}
                      actionLabel={translation.saveWorkflow}
                      onAction={() => saveWorkflowProject(workflow.title, workflow.description)}
                    />
                  ))}
                </div>
              </section>
            </aside>
          </section>
        ) : (
          <section className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,0.92fr)_minmax(320px,1.08fr)]">
            <div className="space-y-6">
              <section className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
                <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-950">
                      {translation.projectsTitle}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {translation.projectsDescription}
                    </p>
                  </div>
                  <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600">
                    {`${projects.length} ${translation.projectsCountLabel}`}
                  </div>
                </div>

                {projects.length === 0 ? (
                  <div className="mt-6 rounded-[24px] border border-dashed border-slate-300 bg-white p-6 text-sm leading-6 text-slate-600">
                    {translation.projectsEmpty}
                  </div>
                ) : (
                  <div className="mt-6 grid gap-4">
                    {projects.map((project) => (
                      <ProjectCard
                        key={project.id}
                        badge={
                          project.kind === "prompt"
                            ? translation.promptProjectBadge
                            : translation.workflowProjectBadge
                        }
                        title={project.title}
                        meta={formatProjectDate(project.createdAt)}
                        description={
                          project.kind === "prompt"
                            ? translation.promptProjectDescription
                            : project.description
                        }
                        actions={
                          <>
                            <button
                              type="button"
                              onClick={() => viewProject(project)}
                              className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                            >
                              {translation.viewProject}
                            </button>
                            <button
                              type="button"
                              onClick={() => startRename(project)}
                              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                            >
                              {translation.renameProject}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProject(project.id)}
                              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                            >
                              {translation.deleteProject}
                            </button>
                          </>
                        }
                      />
                    ))}
                  </div>
                )}
              </section>

              <section className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] border border-slate-200 bg-white p-5">
                  <p className="text-sm font-semibold text-slate-500">
                    {translation.promptProjectBadge}
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-slate-950">
                    {promptProjects.length}
                  </p>
                </div>
                <div className="rounded-[24px] border border-slate-200 bg-white p-5">
                  <p className="text-sm font-semibold text-slate-500">
                    {translation.workflowProjectBadge}
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-slate-950">
                    {workflowProjects.length}
                  </p>
                </div>
              </section>
            </div>

            <aside className="rounded-[28px] border border-slate-200 bg-white p-6">
              <h2 className="text-2xl font-semibold text-slate-950">
                {translation.projectDetailTitle}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {translation.projectDetailDescription}
              </p>

              {selectedProject ? (
                <div className="mt-6 space-y-5">
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-700">
                        {selectedProject.kind === "prompt"
                          ? translation.promptProjectBadge
                          : translation.workflowProjectBadge}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                        {formatProjectDate(selectedProject.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-semibold text-slate-950">
                      {selectedProject.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {uiTranslations[selectedProject.language].languageName} ·{" "}
                      {uiTranslations[selectedProject.language].roles[selectedProject.role]}
                    </p>
                  </div>

                  <div className="rounded-[24px] border border-slate-200 bg-white p-5">
                    <label className="flex flex-col gap-2">
                      <span className="text-sm font-semibold text-slate-700">
                        {translation.projectNameLabel}
                      </span>
                      <input
                        value={draftProjectTitle}
                        onChange={(event) => setDraftProjectTitle(event.target.value)}
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
                      />
                    </label>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => saveRename(selectedProject)}
                        className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                      >
                        {translation.saveRename}
                      </button>
                      {selectedProject.kind === "prompt" ? (
                        <button
                          type="button"
                          onClick={() => startPromptEdit(selectedProject)}
                          className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                          {translation.editProject}
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {selectedProject.kind === "prompt" ? (
                    <pre className="overflow-x-auto whitespace-pre-wrap rounded-[24px] bg-slate-950 p-5 text-sm leading-7 text-slate-100">
                      {selectedProject.prompt}
                    </pre>
                  ) : (
                    <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                      <h3 className="text-base font-semibold text-slate-950">
                        {translation.workflowTitle}
                      </h3>
                      <label className="mt-3 flex flex-col gap-2">
                        <span className="text-sm font-semibold text-slate-700">
                          {translation.workflowDescriptionLabel}
                        </span>
                        <textarea
                          value={draftWorkflowDescription}
                          onChange={(event) => setDraftWorkflowDescription(event.target.value)}
                          rows={5}
                          className="min-h-[140px] rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
                        />
                      </label>
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => saveWorkflowEdits(selectedProject)}
                          className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                          {translation.editProject}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-6 rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm leading-6 text-slate-600">
                  {translation.projectDetailEmpty}
                </div>
              )}
            </aside>
          </section>
        )}
      </div>
    </main>
  );
}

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
import { buildStructuredPrompt, improvePromptValues } from "@/lib/prompt";
import { type SavedProject } from "@/lib/projects";
import { usePersistentLanguage } from "@/lib/usePersistentLanguage";
import { usePersistentProjects } from "@/lib/usePersistentProjects";

type ActiveTab = "workspace" | "workflows" | "projects";
type FeedbackState = {
  message: string;
  tone: "error" | "success";
};

export default function Home() {
  const [language, setLanguage] = usePersistentLanguage();
  const [role, setRole] = useState<Role>("student");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [previewError, setPreviewError] = useState("");
  const [aiPreview, setAiPreview] = useState("");
  const [activeTab, setActiveTab] = useState<ActiveTab>("workspace");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [draftProjectTitle, setDraftProjectTitle] = useState("");
  const [draftWorkflowDescription, setDraftWorkflowDescription] = useState("");
  const [values, setValues] = useState(emptyPromptValues);
  const {
    projects,
    saveProject,
    deleteProject: removeProject,
    updateProject,
  } = usePersistentProjects();

  const translation = uiTranslations[language];
  const workflows = workflowSuggestions[language][role];

  const activeLanguageLabel = useMemo(
    () => languageOptions.find((option) => option.value === language)?.label ?? language,
    [language],
  );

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

  const promptProjects = useMemo(
    () => projects.filter((project) => project.kind === "prompt"),
    [projects],
  );

  const workflowProjects = useMemo(
    () => projects.filter((project) => project.kind === "workflow"),
    [projects],
  );

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) ?? null,
    [projects, selectedProjectId],
  );

  const selectedPromptProject =
    selectedProject?.kind === "prompt" ? selectedProject : null;
  const selectedWorkflowProject =
    selectedProject?.kind === "workflow" ? selectedProject : null;

  useEffect(() => {
    if (!feedback) {
      return undefined;
    }

    const timer = window.setTimeout(() => setFeedback(null), 2400);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  function isBusy(action: string) {
    return busyAction === action;
  }

  function clearPreview() {
    setPreviewError("");
    setAiPreview("");
  }

  function showFeedback(message: string, tone: FeedbackState["tone"] = "success") {
    setFeedback({
      message,
      tone,
    });
  }

  async function runBusyAction<T>(
    action: string,
    task: () => Promise<T> | T,
    successMessage?: string,
  ) {
    setBusyAction(action);

    try {
      const result = await Promise.resolve(task());
      await new Promise((resolve) => window.setTimeout(resolve, 220));

      if (successMessage) {
        showFeedback(successMessage);
      }

      return result;
    } finally {
      setBusyAction((current) => (current === action ? null : current));
    }
  }

  function primeProjectDrafts(project: SavedProject) {
    setSelectedProjectId(project.id);
    setEditingProjectId(null);
    setDraftProjectTitle(project.title);
    setDraftWorkflowDescription(project.kind === "workflow" ? project.description : "");
  }

  function handleLanguageChange(nextLanguage: (typeof languageOptions)[number]["value"]) {
    clearPreview();
    setLanguage(nextLanguage);
  }

  function handleRoleChange(nextRole: Role) {
    clearPreview();
    setRole(nextRole);
  }

  function updateValue(field: PromptField, nextValue: string) {
    clearPreview();
    setValues((current) => ({
      ...current,
      [field]: nextValue,
    }));
  }

  async function copyPromptToClipboard(text: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall back to a manual selection copy path below.
      }
    }

    if (typeof document === "undefined") {
      return false;
    }

    const hiddenTextArea = document.createElement("textarea");
    hiddenTextArea.value = text;
    hiddenTextArea.setAttribute("readonly", "");
    hiddenTextArea.style.position = "fixed";
    hiddenTextArea.style.opacity = "0";
    hiddenTextArea.style.pointerEvents = "none";

    document.body.appendChild(hiddenTextArea);
    hiddenTextArea.select();
    hiddenTextArea.setSelectionRange(0, hiddenTextArea.value.length);

    const copied = document.execCommand("copy");
    document.body.removeChild(hiddenTextArea);

    return copied;
  }

  async function handleCopy() {
    try {
      await runBusyAction("copy", async () => {
        const copied = await copyPromptToClipboard(prompt);

        if (!copied) {
          throw new Error("copy_failed");
        }
      });

      showFeedback(translation.copiedFeedback);
    } catch {
      showFeedback(translation.copyFailedFeedback, "error");
    }
  }

  async function handleImprovePrompt() {
    await runBusyAction(
      "improve-prompt",
      () => {
        clearPreview();
        setValues(
          improvePromptValues({
            language,
            role,
            roleLabel: translation.roles[role],
            translation,
            values,
          }),
        );
      },
      translation.promptImprovedFeedback,
    );
  }

  async function handleGeneratePreview() {
    setPreviewError("");

    try {
      await runBusyAction("preview", async () => {
        const response = await fetch("/api/preview", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            prompt,
          }),
        });

        const data = (await response.json()) as {
          output?: string;
          error?: string;
        };

        if (!response.ok) {
          setPreviewError(data.error || translation.previewError);
          setAiPreview("");
          return;
        }

        setAiPreview(data.output || translation.previewEmpty);
      });
    } catch {
      setPreviewError(translation.previewError);
      setAiPreview("");
    }
  }

  async function savePromptProject() {
    const existingProject = promptProjects.find((project) => project.id === editingProjectId);
    const titleSource = values.instructions || values.context || translation.generatedPromptTitle;
    const generatedTitle = titleSource.slice(0, 60).trim() || translation.generatedPromptTitle;

    await runBusyAction(
      "save-prompt",
      () => {
        const nextProject = {
          id: editingProjectId ?? crypto.randomUUID(),
          kind: "prompt" as const,
          title: existingProject?.title ?? generatedTitle,
          createdAt: existingProject?.createdAt ?? new Date().toISOString(),
          language,
          role,
          values,
          prompt,
        };

        if (editingProjectId) {
          updateProject(editingProjectId, nextProject);
          primeProjectDrafts(nextProject);
          setEditingProjectId(null);
          return;
        }

        saveProject(nextProject);
        primeProjectDrafts(nextProject);
      },
      editingProjectId
        ? translation.promptUpdatedFeedback
        : translation.promptSavedFeedback,
    );
  }

  async function saveWorkflowProject(title: string, description: string) {
    const actionKey = `save-workflow:${title}`;

    await runBusyAction(
      actionKey,
      () => {
        const nextProject = {
          id: crypto.randomUUID(),
          kind: "workflow" as const,
          title,
          createdAt: new Date().toISOString(),
          language,
          role,
          description,
        };

        saveProject(nextProject);
        primeProjectDrafts(nextProject);
      },
      translation.workflowSavedFeedback,
    );
  }

  async function deleteProject(project: SavedProject) {
    const actionKey = `delete-project:${project.id}`;

    await runBusyAction(
      actionKey,
      () => {
        removeProject(project.id);

        if (selectedProjectId === project.id) {
          setSelectedProjectId(null);
          setDraftProjectTitle("");
          setDraftWorkflowDescription("");
        }

        if (editingProjectId === project.id) {
          setEditingProjectId(null);
        }
      },
      translation.projectDeletedFeedback,
    );
  }

  function formatProjectDate(createdAt: string) {
    return new Intl.DateTimeFormat(language, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(createdAt));
  }

  function viewProject(project: SavedProject) {
    primeProjectDrafts(project);
    setActiveTab("projects");
  }

  function startRename(project: SavedProject) {
    primeProjectDrafts(project);
    setActiveTab("projects");
  }

  async function saveRename(project: SavedProject) {
    const nextTitle = draftProjectTitle.trim() || project.title;

    await runBusyAction(
      "rename-project",
      () => {
        const nextProject = {
          ...project,
          title: nextTitle,
        };

        updateProject(project.id, nextProject);
        primeProjectDrafts(nextProject);
      },
      translation.projectRenamedFeedback,
    );
  }

  function startPromptEdit(project: Extract<SavedProject, { kind: "prompt" }>) {
    clearPreview();
    setLanguage(project.language);
    setRole(project.role);
    setValues(project.values);
    setEditingProjectId(project.id);
    setSelectedProjectId(project.id);
    setActiveTab("workspace");
    showFeedback(translation.promptLoadedFeedback);
  }

  async function saveWorkflowEdits(project: Extract<SavedProject, { kind: "workflow" }>) {
    await runBusyAction(
      "update-workflow",
      () => {
        const nextProject = {
          ...project,
          title: draftProjectTitle.trim() || project.title,
          description: draftWorkflowDescription.trim() || project.description,
        };

        updateProject(project.id, nextProject);
        primeProjectDrafts(nextProject);
      },
      translation.workflowUpdatedFeedback,
    );
  }

  const tabItems: Array<{
    value: ActiveTab;
    label: string;
    description: string;
    count?: number;
  }> = [
    {
      value: "workspace",
      label: translation.workspaceTab,
      description: translation.builderTitle,
    },
    {
      value: "workflows",
      label: translation.workflowsTab,
      description: translation.workflowTitle,
      count: workflows.length,
    },
    {
      value: "projects",
      label: translation.projectsTab,
      description: translation.projectsTitle,
      count: projects.length,
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="w-full rounded-[40px] border border-white/70 bg-white/58 p-4 shadow-[0_40px_140px_-72px_rgba(15,23,42,0.65)] backdrop-blur-2xl sm:p-6 lg:p-8">
        <header className="relative overflow-hidden rounded-[34px] border border-white/15 bg-slate-950 px-6 py-7 text-white shadow-[0_38px_140px_-60px_rgba(15,23,42,0.95)] sm:px-8 sm:py-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.28),transparent_26%),radial-gradient(circle_at_82%_18%,rgba(59,130,246,0.22),transparent_24%),linear-gradient(135deg,rgba(15,23,42,0.98),rgba(8,47,73,0.95)_55%,rgba(15,23,42,0.98))]" />
          <div className="absolute -right-24 top-8 h-48 w-48 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-sky-500/15 blur-3xl" />

          <div className="relative flex flex-col gap-8 xl:flex-row xl:items-start xl:justify-between">
            <div className="max-w-4xl">
              <span className="inline-flex rounded-full border border-cyan-300/30 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-cyan-100">
                {translation.appName}
              </span>
              <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                {translation.headline}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                {translation.subheadline}
              </p>
            </div>

            <div className="w-full max-w-sm rounded-[28px] border border-white/15 bg-white/92 p-5 text-slate-950 shadow-[0_28px_90px_-46px_rgba(15,23,42,0.85)] backdrop-blur xl:mt-1">
              <LanguageSelector
                label={translation.languageSelector}
                value={language}
                options={languageOptions}
                onChange={handleLanguageChange}
              />
            </div>
          </div>

          <div className="relative mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] border border-white/12 bg-white/10 p-4 backdrop-blur-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                {translation.languageSelector}
              </p>
              <p className="mt-3 text-lg font-semibold text-white">{activeLanguageLabel}</p>
            </div>
            <div className="rounded-[24px] border border-white/12 bg-white/10 p-4 backdrop-blur-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                {translation.roleSelector}
              </p>
              <p className="mt-3 text-lg font-semibold text-white">
                {translation.roles[role]}
              </p>
            </div>
            <div className="rounded-[24px] border border-white/12 bg-white/10 p-4 backdrop-blur-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-100/80">
                {translation.projectsTab}
              </p>
              <p className="mt-3 text-lg font-semibold text-white">
                {projects.length} {translation.projectsCountLabel}
              </p>
            </div>
          </div>
        </header>

        <div className="mt-6">
          <RoleSelector
            label={translation.roleSelector}
            description={translation.roleDescription}
            value={role}
            options={roleOptions}
            onChange={handleRoleChange}
          />
        </div>

        <nav className="mt-6 rounded-[30px] border border-white/70 bg-white/72 p-2 shadow-[0_30px_100px_-72px_rgba(15,23,42,0.7)] backdrop-blur-xl">
          <div className="grid gap-2 md:grid-cols-3">
            {tabItems.map((tab) => {
              const isActive = activeTab === tab.value;

              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveTab(tab.value)}
                  className={`rounded-[24px] px-4 py-4 text-left transition duration-200 ${
                    isActive
                      ? "bg-slate-950 text-white shadow-[0_28px_80px_-50px_rgba(15,23,42,0.95)]"
                      : "bg-transparent text-slate-600 hover:bg-slate-100/80 hover:text-slate-950"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold tracking-tight">{tab.label}</p>
                      <p
                        className={`mt-1 text-xs leading-5 ${
                          isActive ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {tab.description}
                      </p>
                    </div>
                    {typeof tab.count === "number" ? (
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                          isActive
                            ? "border-white/15 bg-white/10 text-white"
                            : "border-slate-200 bg-white text-slate-500"
                        }`}
                      >
                        {tab.count}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </nav>

        {feedback ? (
          <div
            aria-live="polite"
            className={`mt-5 flex items-start gap-3 rounded-[22px] px-4 py-3 text-sm font-medium shadow-[0_18px_40px_-28px_rgba(15,23,42,0.15)] ${
              feedback.tone === "success"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700 shadow-[0_18px_40px_-28px_rgba(16,185,129,0.45)]"
                : "border border-rose-200 bg-rose-50 text-rose-700 shadow-[0_18px_40px_-28px_rgba(244,63,94,0.28)]"
            }`}
          >
            <span
              className={`mt-1.5 h-2.5 w-2.5 rounded-full ${
                feedback.tone === "success" ? "bg-emerald-500" : "bg-rose-500"
              }`}
            />
            <span>{feedback.message}</span>
          </div>
        ) : null}

        {activeTab === "workspace" ? (
          <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
            <section className="rounded-[30px] border border-white/70 bg-white/80 p-6 shadow-[0_34px_110px_-74px_rgba(15,23,42,0.75)] backdrop-blur-xl sm:p-7">
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-700">
                    {translation.workspaceTab}
                  </span>
                  <h2 className="mt-4 text-3xl font-semibold text-slate-950">
                    {translation.builderTitle}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    {translation.builderDescription}
                  </p>
                </div>
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  {promptFieldOrder.length} {translation.inputFieldsLabel}
                </div>
              </div>

              <div className="grid gap-5">
                {promptFieldOrder.map((field) => (
                  <FormField key={field} label={translation.formLabels[field]} htmlFor={field}>
                    <TextAreaInput
                      id={field}
                      name={field}
                      value={values[field]}
                      placeholder={translation.formPlaceholders[field]}
                      rows={field === "instructions" ? 6 : 4}
                      onChange={(nextValue) => updateValue(field, nextValue)}
                    />
                  </FormField>
                ))}
              </div>
            </section>

            <div className="space-y-6">
              <section className="rounded-[30px] border border-white/70 bg-white/80 p-6 shadow-[0_34px_110px_-74px_rgba(15,23,42,0.75)] backdrop-blur-xl sm:p-7">
                <div className="mb-5 flex flex-col gap-4">
                  <div>
                    <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                      {translation.promptBadge}
                    </span>
                    <h2 className="mt-4 text-3xl font-semibold text-slate-950">
                      {translation.generatedPromptTitle}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {translation.generatedPromptDescription}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleGeneratePreview}
                      disabled={isBusy("preview")}
                      className="rounded-full border border-blue-200 bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 disabled:cursor-wait disabled:opacity-75"
                    >
                      {isBusy("preview")
                        ? translation.generatingPreview
                        : translation.generatePreview}
                    </button>
                    <button
                      type="button"
                      onClick={handleImprovePrompt}
                      disabled={isBusy("improve-prompt")}
                      className="rounded-full border border-cyan-200 bg-cyan-50 px-5 py-3 text-sm font-semibold text-cyan-700 transition hover:border-cyan-300 hover:bg-cyan-100 disabled:cursor-wait disabled:opacity-75"
                    >
                      {isBusy("improve-prompt")
                        ? translation.improvingPrompt
                        : translation.improvePrompt}
                    </button>
                    <button
                      type="button"
                      onClick={savePromptProject}
                      disabled={isBusy("save-prompt")}
                      className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 disabled:cursor-wait disabled:opacity-75"
                    >
                      {isBusy("save-prompt")
                        ? translation.savingPrompt
                        : translation.savePrompt}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopy}
                      disabled={isBusy("copy")}
                      className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-wait disabled:bg-slate-800 disabled:opacity-80"
                    >
                      {isBusy("copy") ? translation.copying : translation.copy}
                    </button>
                  </div>
                </div>

                <pre className="overflow-x-auto whitespace-pre-wrap rounded-[26px] bg-slate-950 p-5 text-sm leading-7 text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                  {prompt}
                </pre>
              </section>

              <section className="rounded-[30px] border border-white/70 bg-white/80 p-6 shadow-[0_34px_110px_-74px_rgba(15,23,42,0.75)] backdrop-blur-xl sm:p-7">
                <div className="mb-5">
                    <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
                    {translation.outputBadge}
                  </span>
                  <h2 className="mt-4 text-3xl font-semibold text-slate-950">
                    {translation.previewTitle}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {translation.previewDescription}
                  </p>
                </div>

                {previewError ? (
                  <div className="mb-4 rounded-[22px] border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-700">
                    {previewError}
                  </div>
                ) : null}

                {isBusy("preview") ? (
                  <div className="rounded-[26px] border border-slate-200 bg-slate-50 p-5">
                    <div className="space-y-3 animate-pulse">
                      <div className="h-4 w-2/3 rounded-full bg-slate-200" />
                      <div className="h-4 w-full rounded-full bg-slate-200" />
                      <div className="h-4 w-[92%] rounded-full bg-slate-200" />
                      <div className="h-4 w-[84%] rounded-full bg-slate-200" />
                      <div className="h-4 w-[65%] rounded-full bg-slate-200" />
                    </div>
                  </div>
                ) : (
                  <div
                    aria-live="polite"
                    className="overflow-x-auto whitespace-pre-wrap rounded-[26px] border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-700"
                  >
                    {aiPreview || translation.previewPlaceholder}
                  </div>
                )}
              </section>
            </div>
          </section>
        ) : null}

        {activeTab === "workflows" ? (
          <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <section className="rounded-[30px] border border-white/70 bg-white/80 p-6 shadow-[0_34px_110px_-74px_rgba(15,23,42,0.75)] backdrop-blur-xl sm:p-7">
              <span className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-700">
                {translation.workflowsTab}
              </span>
              <h2 className="mt-4 text-3xl font-semibold text-slate-950">
                {translation.samplePromptTitle}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {translation.samplePromptDescription}
              </p>

              <div className="mt-6 rounded-[26px] bg-slate-950 p-6 text-sm leading-7 text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                {samplePrompts[language]}
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                    {translation.roleSelector}
                  </p>
                  <p className="mt-2 text-lg font-semibold text-slate-950">
                    {translation.roles[role]}
                  </p>
                </div>
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                    {translation.workflowTitle}
                  </p>
                  <p className="mt-2 text-lg font-semibold text-slate-950">
                    {workflows.length} {translation.curatedSuggestionsLabel}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-[30px] border border-white/70 bg-white/80 p-6 shadow-[0_34px_110px_-74px_rgba(15,23,42,0.75)] backdrop-blur-xl sm:p-7">
              <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-3xl font-semibold text-slate-950">
                    {translation.workflowTitle}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    {translation.workflowDescription}
                  </p>
                </div>
                <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600">
                  {translation.saveWorkflowHint}
                </div>
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {workflows.map((workflow) => {
                  const actionKey = `save-workflow:${workflow.title}`;

                  return (
                    <WorkflowCard
                      key={workflow.title}
                      badgeLabel={translation.workflowBadge}
                      title={workflow.title}
                      description={workflow.description}
                      actionLabel={translation.saveWorkflow}
                      actionLoading={isBusy(actionKey)}
                      actionLoadingLabel={translation.savingWorkflow}
                      onAction={() => saveWorkflowProject(workflow.title, workflow.description)}
                    />
                  );
                })}
              </div>
            </section>
          </section>
        ) : null}

        {activeTab === "projects" ? (
          <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(360px,1.08fr)]">
            <div className="space-y-6">
              <section className="rounded-[30px] border border-white/70 bg-white/80 p-6 shadow-[0_34px_110px_-74px_rgba(15,23,42,0.75)] backdrop-blur-xl sm:p-7">
                <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <span className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-700">
                      {translation.projectsTab}
                    </span>
                    <h2 className="mt-4 text-3xl font-semibold text-slate-950">
                      {translation.projectsTitle}
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                      {translation.projectsDescription}
                    </p>
                  </div>
                  <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600">
                    {projects.length} {translation.projectsCountLabel}
                  </div>
                </div>

                {projects.length === 0 ? (
                  <div className="mt-6 rounded-[24px] border border-dashed border-slate-300 bg-white p-6 text-sm leading-6 text-slate-600">
                    {translation.projectsEmpty}
                  </div>
                ) : (
                  <div className="mt-6 grid gap-4 xl:grid-cols-2">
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
                              className="rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                            >
                              {translation.viewProject}
                            </button>
                            <button
                              type="button"
                              onClick={() => startRename(project)}
                              className="rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                            >
                              {translation.renameProject}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProject(project)}
                              disabled={isBusy(`delete-project:${project.id}`)}
                              className="rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-wait disabled:border-rose-200 disabled:bg-rose-50 disabled:text-rose-700 disabled:opacity-80"
                            >
                              {isBusy(`delete-project:${project.id}`)
                                ? translation.deletingProject
                                : translation.deleteProject}
                            </button>
                          </>
                        }
                      />
                    ))}
                  </div>
                )}
              </section>

              <section className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-5 shadow-[0_28px_80px_-64px_rgba(15,23,42,0.7)] backdrop-blur-xl">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                    {translation.promptProjectBadge}
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-slate-950">
                    {promptProjects.length}
                  </p>
                </div>
                <div className="rounded-[24px] border border-white/70 bg-white/80 p-5 shadow-[0_28px_80px_-64px_rgba(15,23,42,0.7)] backdrop-blur-xl">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                    {translation.workflowProjectBadge}
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-slate-950">
                    {workflowProjects.length}
                  </p>
                </div>
              </section>
            </div>

            <aside className="rounded-[30px] border border-white/70 bg-white/80 p-6 shadow-[0_34px_110px_-74px_rgba(15,23,42,0.75)] backdrop-blur-xl sm:p-7">
              <div className="border-b border-slate-200 pb-5">
                <h2 className="text-3xl font-semibold text-slate-950">
                  {translation.projectDetailTitle}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {translation.projectDetailDescription}
                </p>
              </div>

              {selectedProject ? (
                <div className="mt-6 space-y-5">
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-700">
                        {selectedProject.kind === "prompt"
                          ? translation.promptProjectBadge
                          : translation.workflowProjectBadge}
                      </span>
                      <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                        {formatProjectDate(selectedProject.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-4 text-2xl font-semibold text-slate-950">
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
                        className="rounded-[20px] border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
                      />
                    </label>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => saveRename(selectedProject)}
                        disabled={isBusy("rename-project")}
                        className="rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 disabled:cursor-wait disabled:border-cyan-200 disabled:bg-cyan-50 disabled:text-cyan-700 disabled:opacity-80"
                      >
                        {isBusy("rename-project")
                          ? translation.renamingProject
                          : translation.saveRename}
                      </button>
                      {selectedPromptProject ? (
                        <button
                          type="button"
                          onClick={() => startPromptEdit(selectedPromptProject)}
                          className="rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                          {translation.editProject}
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {selectedPromptProject ? (
                    <div className="rounded-[24px] bg-slate-950 p-5 text-sm leading-7 text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-100">
                          {translation.promptBadge}
                        </span>
                        <span className="text-xs uppercase tracking-[0.18em] text-slate-400">
                          {translation.editProject}
                        </span>
                      </div>
                      <pre className="overflow-x-auto whitespace-pre-wrap">{selectedPromptProject.prompt}</pre>
                    </div>
                  ) : null}

                  {selectedWorkflowProject ? (
                    <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                      <h3 className="text-lg font-semibold text-slate-950">
                        {translation.workflowTitle}
                      </h3>
                      <label className="mt-4 flex flex-col gap-2">
                        <span className="text-sm font-semibold text-slate-700">
                          {translation.workflowDescriptionLabel}
                        </span>
                        <textarea
                          value={draftWorkflowDescription}
                          onChange={(event) => setDraftWorkflowDescription(event.target.value)}
                          rows={6}
                          className="min-h-[160px] rounded-[24px] border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
                        />
                      </label>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => saveWorkflowEdits(selectedWorkflowProject)}
                          disabled={isBusy("update-workflow")}
                          className="rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-wait disabled:bg-slate-800 disabled:opacity-80"
                        >
                          {isBusy("update-workflow")
                            ? translation.updatingWorkflow
                            : translation.saveChanges}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="mt-6 rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-sm leading-6 text-slate-600">
                  {translation.projectDetailEmpty}
                </div>
              )}
            </aside>
          </section>
        ) : null}
      </div>
    </main>
  );
}

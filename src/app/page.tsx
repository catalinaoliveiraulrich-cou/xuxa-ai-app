"use client";

import { useEffect, useMemo, useState } from "react";
import { FormField } from "@/components/FormField";
import { LanguageSelector } from "@/components/LanguageSelector";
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
import { usePersistentLanguage } from "@/lib/usePersistentLanguage";

export default function Home() {
  const [language, setLanguage] = usePersistentLanguage();
  const [role, setRole] = useState<Role>("student");
  const [copied, setCopied] = useState(false);
  const [values, setValues] = useState(emptyPromptValues);

  useEffect(() => {
    if (!copied) {
      return undefined;
    }

    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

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
                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  {copied ? translation.copied : translation.copy}
                </button>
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
              <h2 className="text-2xl font-semibold text-slate-950">
                {translation.workflowTitle}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {translation.workflowDescription}
              </p>
              <div className="mt-6 grid gap-4">
                {workflows.map((workflow) => (
                  <WorkflowCard
                    key={workflow.title}
                    title={workflow.title}
                    description={workflow.description}
                  />
                ))}
              </div>
            </section>
          </aside>
        </section>
      </div>
    </main>
  );
}

import { roleDescriptions, type Language, type PromptValues, type Role, type TranslationSchema } from "@/data/catalog";

type BuildStructuredPromptArgs = {
  language: Language;
  role: Role;
  roleLabel: string;
  translation: TranslationSchema;
  values: PromptValues;
};

export function buildStructuredPrompt({
  language,
  role,
  roleLabel,
  translation,
  values,
}: BuildStructuredPromptArgs) {
  const emptyValue = translation.defaults.empty;
  const sections = translation.sections;

  return [
    sections.role,
    `${roleLabel} - ${roleDescriptions[language][role]}`,
    "",
    sections.instructions,
    [values.instructions || emptyValue, translation.outputInstruction].join("\n"),
    "",
    sections.context,
    values.context || emptyValue,
    "",
    sections.example,
    values.example || emptyValue,
    "",
    sections.limitations,
    values.limitations || emptyValue,
    "",
    sections.reassess,
    translation.reassessInstruction,
  ].join("\n");
}

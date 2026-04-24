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

type ImprovePromptArgs = {
  language: Language;
  role: Role;
  roleLabel: string;
  translation: TranslationSchema;
  values: PromptValues;
};

const improveTemplates: Record<
  Language,
  {
    instructionsPrefix: string;
    instructionsSuffix: string;
    contextPrefix: string;
    contextSuffix: string;
    examplePrefix: string;
    exampleSuffix: string;
    limitationsPrefix: string;
    limitationsSuffix: string;
  }
> = {
  en: {
    instructionsPrefix: "Act as a focused",
    instructionsSuffix:
      "Break the work into clear steps, state the expected deliverable, and optimize for precision and relevance.",
    contextPrefix: "Use this context to ground the response:",
    contextSuffix:
      "Call out the target audience, main objective, and any operational details that shape the answer.",
    examplePrefix: "Model the response after this reference:",
    exampleSuffix:
      "Keep the tone, formatting, and level of detail consistent with the example when it improves quality.",
    limitationsPrefix: "Respect these constraints without exception:",
    limitationsSuffix:
      "If information is missing, make the safest reasonable assumption and explicitly note any uncertainty.",
  },
  es: {
    instructionsPrefix: "Actúa como un",
    instructionsSuffix:
      "Divide el trabajo en pasos claros, define el entregable esperado y prioriza precisión y relevancia.",
    contextPrefix: "Usa este contexto para fundamentar la respuesta:",
    contextSuffix:
      "Ten en cuenta la audiencia, el objetivo principal y los detalles operativos que condicionan la respuesta.",
    examplePrefix: "Toma esta referencia como modelo de respuesta:",
    exampleSuffix:
      "Mantén el tono, el formato y el nivel de detalle del ejemplo cuando eso mejore la calidad.",
    limitationsPrefix: "Respeta estas restricciones sin excepción:",
    limitationsSuffix:
      "Si falta información, haz la suposición razonable más segura e indica cualquier incertidumbre.",
  },
  "pt-BR": {
    instructionsPrefix: "Atue como um",
    instructionsSuffix:
      "Divida o trabalho em etapas claras, defina o entregável esperado e priorize precisão e relevância.",
    contextPrefix: "Use este contexto para orientar a resposta:",
    contextSuffix:
      "Considere o público, o objetivo principal e os detalhes operacionais que moldam a resposta.",
    examplePrefix: "Use esta referência como modelo de resposta:",
    exampleSuffix:
      "Mantenha o tom, o formato e o nível de detalhe do exemplo quando isso melhorar a qualidade.",
    limitationsPrefix: "Respeite estas restrições sem exceção:",
    limitationsSuffix:
      "Se faltar informação, faça a suposição razoável mais segura e sinalize qualquer incerteza.",
  },
  de: {
    instructionsPrefix: "Handle als",
    instructionsSuffix:
      "Teile die Aufgabe in klare Schritte auf, benenne das erwartete Ergebnis und optimiere auf Präzision und Relevanz.",
    contextPrefix: "Nutze diesen Kontext als Grundlage für die Antwort:",
    contextSuffix:
      "Berücksichtige Zielgruppe, Hauptziel und operative Details, die die Antwort beeinflussen.",
    examplePrefix: "Nutze diese Referenz als Antwortmuster:",
    exampleSuffix:
      "Übernimm Ton, Format und Detailgrad des Beispiels, wenn dadurch die Qualität steigt.",
    limitationsPrefix: "Beachte diese Einschränkungen ohne Ausnahme:",
    limitationsSuffix:
      "Falls Informationen fehlen, triff die sicherste vertretbare Annahme und markiere Unsicherheiten klar.",
  },
  fr: {
    instructionsPrefix: "Agis comme un",
    instructionsSuffix:
      "Découpe le travail en étapes claires, précise le livrable attendu et privilégie précision et pertinence.",
    contextPrefix: "Utilise ce contexte pour cadrer la réponse :",
    contextSuffix:
      "Prends en compte l’audience, l’objectif principal et les détails opérationnels qui influencent la réponse.",
    examplePrefix: "Appuie-toi sur cette référence comme modèle de réponse :",
    exampleSuffix:
      "Conserve le ton, le format et le niveau de détail de l’exemple quand cela améliore la qualité.",
    limitationsPrefix: "Respecte ces contraintes sans exception :",
    limitationsSuffix:
      "S’il manque des informations, fais l’hypothèse raisonnable la plus sûre et signale toute incertitude.",
  },
  it: {
    instructionsPrefix: "Agisci come un",
    instructionsSuffix:
      "Suddividi il lavoro in passaggi chiari, definisci il risultato atteso e privilegia precisione e pertinenza.",
    contextPrefix: "Usa questo contesto per orientare la risposta:",
    contextSuffix:
      "Considera pubblico, obiettivo principale e dettagli operativi che influenzano la risposta.",
    examplePrefix: "Usa questo riferimento come modello di risposta:",
    exampleSuffix:
      "Mantieni tono, formato e livello di dettaglio dell’esempio quando questo migliora la qualità.",
    limitationsPrefix: "Rispetta questi vincoli senza eccezioni:",
    limitationsSuffix:
      "Se mancano informazioni, fai l’ipotesi ragionevole più sicura e segnala ogni incertezza.",
  },
};

function withFallback(value: string, emptyValue: string) {
  return value.trim() || emptyValue;
}

export function improvePromptValues({
  language,
  role,
  roleLabel,
  translation,
  values,
}: ImprovePromptArgs): PromptValues {
  const template = improveTemplates[language];
  const emptyValue = translation.defaults.empty;

  return {
    instructions: [
      `${template.instructionsPrefix} ${roleLabel}.`,
      withFallback(values.instructions, emptyValue),
      roleDescriptions[language][role],
      template.instructionsSuffix,
    ].join("\n"),
    context: [
      template.contextPrefix,
      withFallback(values.context, emptyValue),
      template.contextSuffix,
    ].join("\n"),
    example: [
      template.examplePrefix,
      withFallback(values.example, emptyValue),
      template.exampleSuffix,
    ].join("\n"),
    limitations: [
      template.limitationsPrefix,
      withFallback(values.limitations, emptyValue),
      template.limitationsSuffix,
    ].join("\n"),
  };
}

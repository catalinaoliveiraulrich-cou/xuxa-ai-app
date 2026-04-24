import translations from "@/data/translations.json";

export const languages = ["en", "es", "pt-BR", "de", "fr", "it"] as const;
export const roleOrder = [
  "student",
  "legal",
  "communications",
  "sales",
  "founder",
  "other",
] as const;
export const promptFieldOrder = [
  "instructions",
  "context",
  "example",
  "limitations",
] as const;

export type Language = (typeof languages)[number];
export type Role = (typeof roleOrder)[number];
export type PromptField = (typeof promptFieldOrder)[number];
export type TranslationSchema = (typeof translations)["en"];
export type PromptValues = Record<PromptField, string>;

export const uiTranslations = translations as Record<Language, TranslationSchema>;

export const languageOptions = languages.map((language) => ({
  value: language,
  label: uiTranslations[language].languageName,
}));

export function isLanguage(value: string | null): value is Language {
  return value !== null && languages.some((language) => language === value);
}

export const emptyPromptValues: PromptValues = {
  instructions: "",
  context: "",
  example: "",
  limitations: "",
};

export const samplePrompts: Record<Language, string> = {
  en: "Draft a concise internal memo explaining a new AI usage policy for a 40-person company. Keep the tone calm, practical, and easy to scan.",
  es: "Redacta un memo interno conciso que explique una nueva política de uso de IA para una empresa de 40 personas. Mantén un tono claro, práctico y fácil de leer.",
  "pt-BR":
    "Redija um memo interno conciso explicando uma nova política de uso de IA para uma empresa de 40 pessoas. Mantenha um tom claro, prático e fácil de escanear.",
  de: "Verfasse ein kurzes internes Memo, das eine neue KI-Nutzungsrichtlinie für ein 40-köpfiges Unternehmen erklärt. Der Ton soll ruhig, praktisch und gut scanbar sein.",
  fr: "Rédigez une note interne concise expliquant une nouvelle politique d’usage de l’IA pour une entreprise de 40 personnes. Gardez un ton clair, pratique et facile à parcourir.",
  it: "Scrivi un memo interno conciso che spieghi una nuova policy sull’uso dell’IA per un’azienda di 40 persone. Mantieni un tono chiaro, pratico e facile da scorrere."
};

export const roleDescriptions: Record<Language, Record<Role, string>> = {
  en: {
    student: "A patient tutor who explains clearly and supports learning step by step.",
    legal: "A careful legal assistant who values precision, structure, and clear caveats.",
    communications: "A communications strategist who optimizes clarity, tone, and audience fit.",
    sales: "A sales copilot focused on persuasion, qualification, and follow-through.",
    founder: "A founder-minded operator balancing speed, judgment, and prioritization.",
    other: "A flexible AI collaborator that adapts to the user’s real working context."
  },
  es: {
    student: "Un tutor paciente que explica con claridad y acompaña el aprendizaje paso a paso.",
    legal: "Un asistente legal cuidadoso que prioriza precisión, estructura y advertencias claras.",
    communications: "Un estratega de comunicación que optimiza claridad, tono y adecuación a la audiencia.",
    sales: "Un copiloto comercial centrado en persuasión, calificación y seguimiento.",
    founder: "Un operador con mentalidad de fundador que equilibra velocidad, criterio y prioridades.",
    other: "Un colaborador de IA flexible que se adapta al contexto real de trabajo del usuario."
  },
  "pt-BR": {
    student: "Um tutor paciente que explica com clareza e apoia o aprendizado passo a passo.",
    legal: "Um assistente jurídico cuidadoso que prioriza precisão, estrutura e alertas claros.",
    communications: "Um estrategista de comunicação que otimiza clareza, tom e aderência ao público.",
    sales: "Um copiloto de vendas focado em persuasão, qualificação e acompanhamento.",
    founder: "Um operador com mentalidade de founder, equilibrando velocidade, critério e prioridades.",
    other: "Um colaborador de IA flexível que se adapta ao contexto real de trabalho da pessoa usuária."
  },
  de: {
    student: "Ein geduldiger Tutor, der klar erklärt und Lernen Schritt für Schritt begleitet.",
    legal: "Ein sorgfältiger Rechtsassistent mit Fokus auf Präzision, Struktur und klare Hinweise.",
    communications: "Ein Kommunikationsstratege mit Fokus auf Klarheit, Tonalität und Zielgruppenfit.",
    sales: "Ein Vertriebs-Copilot mit Fokus auf Überzeugung, Qualifizierung und Nachfassen.",
    founder: "Ein founder-orientierter Operator, der Tempo, Urteilsvermögen und Prioritäten ausbalanciert.",
    other: "Ein flexibler KI-Partner, der sich an den echten Arbeitskontext der Person anpasst."
  },
  fr: {
    student: "Un tuteur patient qui explique clairement et accompagne l’apprentissage étape par étape.",
    legal: "Un assistant juridique rigoureux qui privilégie précision, structure et réserves claires.",
    communications: "Un stratège communication qui optimise clarté, ton et adéquation à l’audience.",
    sales: "Un copilote commercial centré sur la persuasion, la qualification et le suivi.",
    founder: "Un opérateur avec un esprit founder qui équilibre vitesse, jugement et priorités.",
    other: "Un collaborateur IA souple qui s’adapte au contexte réel de travail de l’utilisateur."
  },
  it: {
    student: "Un tutor paziente che spiega con chiarezza e supporta l’apprendimento passo dopo passo.",
    legal: "Un assistente legale accurato che privilegia precisione, struttura e avvertenze chiare.",
    communications: "Uno stratega della comunicazione che ottimizza chiarezza, tono e aderenza al pubblico.",
    sales: "Un copilota vendite focalizzato su persuasione, qualificazione e follow-up.",
    founder: "Un operatore con mentalità da founder che bilancia velocità, giudizio e priorità.",
    other: "Un collaboratore IA flessibile che si adatta al vero contesto di lavoro dell’utente."
  }
};

import type { Language, Role } from "@/data/catalog";

export type WorkflowSuggestion = {
  title: string;
  description: string;
};

export const workflowSuggestions: Record<Language, Record<Role, WorkflowSuggestion[]>> = {
  en: {
    student: [
      { title: "Study Plan Generator", description: "Turn a chapter or syllabus into a study calendar with milestones and self-checks." },
      { title: "Explain and Quiz Loop", description: "Ask the AI to explain a concept simply, then generate practice questions to test retention." },
      { title: "Essay Revision Workflow", description: "Draft an outline, expand section by section, and review against a rubric." }
    ],
    legal: [
      { title: "Clause Review Pass", description: "Summarize contract clauses, flag unclear language, and surface negotiation risks." },
      { title: "Policy Comparison Review", description: "Compare an old and new policy version and highlight practical operational changes." },
      { title: "Case Brief Drafting", description: "Convert source material into a structured case brief for internal review." }
    ],
    communications: [
      { title: "Campaign Message Matrix", description: "Adapt one message for email, social, and leadership audiences while keeping tone consistent." },
      { title: "Press Response Kit", description: "Prepare talking points, FAQs, and a holding statement for a fast-moving situation." },
      { title: "Content Repurposing Flow", description: "Transform one long-form asset into short posts, an email, and a web summary." }
    ],
    sales: [
      { title: "Discovery Prep Workflow", description: "Research the account, list likely pain points, and create tailored discovery questions." },
      { title: "Follow-Up Sequence Builder", description: "Generate a multi-step follow-up series after a meeting, with clear next actions." },
      { title: "Objection Response Pack", description: "Prepare crisp answers to common objections with relevant proof points." }
    ],
    founder: [
      { title: "Weekly Founder Brief", description: "Turn scattered notes into a focused update covering wins, blockers, and next bets." },
      { title: "Launch Readiness Review", description: "Pressure-test a launch plan across product, operations, and go-to-market concerns." },
      { title: "Customer Insight Synthesizer", description: "Condense customer calls into themes, decisions, and experiment ideas." }
    ],
    other: [
      { title: "Meeting to Action Plan", description: "Convert messy notes into decisions, owners, deadlines, and a short recap." },
      { title: "Research Condenser", description: "Reduce long material into practical takeaways and recommended next steps." },
      { title: "Decision Memo Builder", description: "Structure options, tradeoffs, and a clear recommendation for stakeholders." }
    ]
  },
  es: {
    student: [
      { title: "Generador de plan de estudio", description: "Convierte un capítulo o temario en un calendario de estudio con hitos y autoevaluaciones." },
      { title: "Bucle de explicar y evaluar", description: "Pide a la IA que explique un concepto de forma simple y luego cree preguntas para comprobar la retención." },
      { title: "Flujo de revisión de ensayos", description: "Crea un esquema, desarrolla cada sección y revisa el resultado con una rúbrica." }
    ],
    legal: [
      { title: "Revisión de cláusulas", description: "Resume cláusulas contractuales, señala lenguaje ambiguo y destaca riesgos de negociación." },
      { title: "Comparación de políticas", description: "Compara una política anterior con una nueva y resalta cambios operativos relevantes." },
      { title: "Borrador de caso", description: "Convierte material fuente en un brief jurídico estructurado para revisión interna." }
    ],
    communications: [
      { title: "Matriz de mensajes", description: "Adapta un mensaje a email, redes y liderazgo manteniendo consistencia de tono." },
      { title: "Kit de respuesta pública", description: "Prepara talking points, preguntas frecuentes y un mensaje base para una situación sensible." },
      { title: "Flujo de reutilización de contenido", description: "Transforma un contenido largo en publicaciones cortas, email y resumen web." }
    ],
    sales: [
      { title: "Preparación para discovery", description: "Investiga la cuenta, detecta pains probables y crea preguntas personalizadas." },
      { title: "Generador de seguimiento", description: "Crea una secuencia de seguimiento posterior a una reunión con próximos pasos claros." },
      { title: "Paquete de objeciones", description: "Prepara respuestas breves a objeciones frecuentes con evidencia relevante." }
    ],
    founder: [
      { title: "Brief semanal del fundador", description: "Convierte notas dispersas en una actualización clara sobre avances, bloqueos y siguientes apuestas." },
      { title: "Revisión de lanzamiento", description: "Pon a prueba un plan de lanzamiento desde producto, operaciones y go-to-market." },
      { title: "Síntesis de insights de clientes", description: "Condensa entrevistas con clientes en temas, decisiones e ideas de experimentos." }
    ],
    other: [
      { title: "De reunión a plan de acción", description: "Convierte notas desordenadas en decisiones, responsables, fechas y un breve resumen." },
      { title: "Condensador de investigación", description: "Reduce material extenso a aprendizajes prácticos y siguientes pasos recomendados." },
      { title: "Constructor de memo de decisión", description: "Organiza opciones, tradeoffs y una recomendación clara para stakeholders." }
    ]
  },
  "pt-BR": {
    student: [
      { title: "Gerador de plano de estudo", description: "Transforme um capítulo ou conteúdo em um calendário de estudo com marcos e autoavaliações." },
      { title: "Ciclo de explicar e testar", description: "Peça para a IA explicar um conceito de forma simples e depois criar perguntas para medir retenção." },
      { title: "Fluxo de revisão de redação", description: "Monte um esboço, desenvolva por seção e revise o resultado com critérios claros." }
    ],
    legal: [
      { title: "Revisão de cláusulas", description: "Resuma cláusulas contratuais, sinalize linguagem ambígua e destaque riscos de negociação." },
      { title: "Comparação de políticas", description: "Compare uma versão antiga e uma nova política e destaque mudanças operacionais importantes." },
      { title: "Rascunho de briefing jurídico", description: "Transforme material-fonte em um briefing jurídico estruturado para revisão interna." }
    ],
    communications: [
      { title: "Matriz de mensagens", description: "Adapte uma mensagem para email, redes e liderança mantendo consistência de tom." },
      { title: "Kit de resposta pública", description: "Prepare talking points, perguntas frequentes e um texto-base para uma situação sensível." },
      { title: "Fluxo de reaproveitamento de conteúdo", description: "Transforme um conteúdo longo em posts curtos, email e resumo para web." }
    ],
    sales: [
      { title: "Preparação para discovery", description: "Pesquise a conta, identifique dores prováveis e crie perguntas personalizadas." },
      { title: "Gerador de follow-up", description: "Monte uma sequência de follow-up após uma reunião com próximos passos claros." },
      { title: "Pacote de objeções", description: "Prepare respostas curtas para objeções comuns com provas relevantes." }
    ],
    founder: [
      { title: "Brief semanal do fundador", description: "Converta notas soltas em uma atualização objetiva sobre avanços, bloqueios e próximas apostas." },
      { title: "Revisão de prontidão para lançamento", description: "Teste um plano de lançamento sob a ótica de produto, operações e go-to-market." },
      { title: "Síntese de insights de clientes", description: "Condense conversas com clientes em temas, decisões e ideias de experimentos." }
    ],
    other: [
      { title: "Da reunião ao plano de ação", description: "Converta notas bagunçadas em decisões, responsáveis, prazos e um resumo curto." },
      { title: "Condensador de pesquisa", description: "Reduza materiais longos a aprendizados práticos e próximos passos recomendados." },
      { title: "Construtor de memo de decisão", description: "Estruture opções, trade-offs e uma recomendação clara para stakeholders." }
    ]
  },
  de: {
    student: [
      { title: "Lernplan-Generator", description: "Verwandle ein Kapitel oder Skript in einen Lernplan mit Meilensteinen und Selbsttests." },
      { title: "Erklären-und-Abfragen-Schleife", description: "Lass dir ein Konzept einfach erklären und anschließend Quizfragen zur Lernkontrolle erzeugen." },
      { title: "Workflow zur Aufsatzüberarbeitung", description: "Erstelle eine Gliederung, schreibe abschnittsweise und prüfe das Ergebnis mit einem Bewertungsraster." }
    ],
    legal: [
      { title: "Klauselprüfung", description: "Fasse Vertragsklauseln zusammen, markiere unklare Formulierungen und zeige Verhandlungsrisiken auf." },
      { title: "Richtlinienvergleich", description: "Vergleiche eine alte und neue Richtlinienversion und hebe praktische Änderungen hervor." },
      { title: "Fallbrief-Entwurf", description: "Überführe Ausgangsmaterial in einen strukturierten Fallbrief für internes Review." }
    ],
    communications: [
      { title: "Botschaften-Matrix", description: "Passe eine Kernbotschaft für E-Mail, Social und Führungskräfte an, ohne den Ton zu verlieren." },
      { title: "Presse-Reaktionskit", description: "Erstelle Talking Points, FAQ und ein Holding Statement für eine schnelle Lage." },
      { title: "Content-Weiterverwertung", description: "Mache aus einem längeren Inhalt kurze Posts, eine E-Mail und eine Web-Zusammenfassung." }
    ],
    sales: [
      { title: "Discovery-Vorbereitung", description: "Recherchiere den Account, identifiziere wahrscheinliche Pain Points und formuliere passende Fragen." },
      { title: "Follow-up-Generator", description: "Erstelle eine mehrstufige Follow-up-Sequenz nach einem Meeting mit klaren nächsten Schritten." },
      { title: "Einwand-Paket", description: "Bereite knappe Antworten auf häufige Einwände mit passenden Belegen vor." }
    ],
    founder: [
      { title: "Wöchentliches Founder-Briefing", description: "Mache aus verstreuten Notizen ein fokussiertes Update zu Erfolgen, Blockern und nächsten Wetten." },
      { title: "Launch-Readiness-Review", description: "Prüfe einen Launch-Plan aus Sicht von Produkt, Operations und Go-to-Market." },
      { title: "Kunden-Insight-Synthese", description: "Verdichte Kundengespräche zu Themen, Entscheidungen und Experimentideen." }
    ],
    other: [
      { title: "Vom Meeting zum Aktionsplan", description: "Verwandle ungeordnete Notizen in Entscheidungen, Verantwortliche, Fristen und ein kurzes Recap." },
      { title: "Research-Verdichter", description: "Reduziere lange Materialien auf praktische Erkenntnisse und empfohlene nächste Schritte." },
      { title: "Entscheidungsmemo-Builder", description: "Strukturiere Optionen, Abwägungen und eine klare Empfehlung für Stakeholder." }
    ]
  },
  fr: {
    student: [
      { title: "Générateur de plan d’étude", description: "Transformez un chapitre ou un programme en calendrier d’étude avec jalons et autoévaluations." },
      { title: "Boucle expliquer et quiz", description: "Demandez à l’IA d’expliquer simplement un concept puis de créer des questions pour vérifier la rétention." },
      { title: "Workflow de révision d’essai", description: "Créez un plan, développez section par section et relisez avec une grille d’évaluation." }
    ],
    legal: [
      { title: "Revue de clauses", description: "Résumez les clauses contractuelles, signalez les formulations floues et mettez en avant les risques de négociation." },
      { title: "Comparaison de politiques", description: "Comparez une ancienne et une nouvelle version d’une politique et soulignez les changements opérationnels." },
      { title: "Brouillon de brief juridique", description: "Transformez des sources en brief juridique structuré pour une revue interne." }
    ],
    communications: [
      { title: "Matrice de messages", description: "Adaptez un message pour l’email, les réseaux et la direction tout en gardant un ton cohérent." },
      { title: "Kit de réponse média", description: "Préparez des messages clés, une FAQ et une déclaration d’attente pour une situation rapide." },
      { title: "Workflow de réutilisation de contenu", description: "Transformez un contenu long en posts courts, email et résumé web." }
    ],
    sales: [
      { title: "Préparation de discovery", description: "Analysez le compte, identifiez les pains probables et rédigez des questions adaptées." },
      { title: "Générateur de relance", description: "Créez une séquence de relance après réunion avec des prochaines étapes explicites." },
      { title: "Pack d’objections", description: "Préparez des réponses courtes aux objections fréquentes avec des preuves utiles." }
    ],
    founder: [
      { title: "Brief hebdomadaire du fondateur", description: "Transformez des notes éparses en mise à jour focalisée sur avancées, blocages et prochains paris." },
      { title: "Revue de lancement", description: "Testez un plan de lancement côté produit, opérations et go-to-market." },
      { title: "Synthèse des insights clients", description: "Condensez les appels clients en thèmes, décisions et idées d’expériences." }
    ],
    other: [
      { title: "De la réunion au plan d’action", description: "Transformez des notes désordonnées en décisions, responsables, échéances et bref recap." },
      { title: "Condensateur de recherche", description: "Réduisez des matériaux longs à des enseignements concrets et à des prochaines étapes." },
      { title: "Générateur de mémo de décision", description: "Structurez options, arbitrages et recommandation claire pour les parties prenantes." }
    ]
  },
  it: {
    student: [
      { title: "Generatore di piano di studio", description: "Trasforma un capitolo o un programma in un calendario di studio con tappe e autovalutazioni." },
      { title: "Ciclo spiega e verifica", description: "Chiedi all’IA di spiegare un concetto in modo semplice e poi di creare domande per verificare la memorizzazione." },
      { title: "Workflow di revisione elaborato", description: "Crea una scaletta, sviluppa sezione per sezione e rivedi il risultato con una griglia." }
    ],
    legal: [
      { title: "Revisione delle clausole", description: "Riassumi clausole contrattuali, segnala formulazioni ambigue e metti in evidenza i rischi negoziali." },
      { title: "Confronto tra policy", description: "Confronta una vecchia e una nuova policy evidenziando i cambiamenti operativi più importanti." },
      { title: "Bozza di brief legale", description: "Trasforma materiali di partenza in un brief legale strutturato per revisione interna." }
    ],
    communications: [
      { title: "Matrice dei messaggi", description: "Adatta un messaggio per email, social e leadership mantenendo coerenza di tono." },
      { title: "Kit di risposta pubblica", description: "Prepara messaggi chiave, FAQ e uno statement di attesa per una situazione rapida." },
      { title: "Workflow di riuso contenuti", description: "Trasforma un contenuto lungo in post brevi, email e sintesi web." }
    ],
    sales: [
      { title: "Preparazione discovery", description: "Analizza l’account, individua pain point probabili e scrivi domande su misura." },
      { title: "Generatore di follow-up", description: "Crea una sequenza di follow-up dopo un incontro con prossimi passi chiari." },
      { title: "Pacchetto obiezioni", description: "Prepara risposte brevi alle obiezioni più comuni con prove rilevanti." }
    ],
    founder: [
      { title: "Brief settimanale del fondatore", description: "Trasforma note sparse in un aggiornamento focalizzato su progressi, blocchi e prossime scommesse." },
      { title: "Revisione di lancio", description: "Metti alla prova un piano di lancio dal punto di vista di prodotto, operations e go-to-market." },
      { title: "Sintesi degli insight clienti", description: "Condensa le call con i clienti in temi, decisioni e idee di esperimenti." }
    ],
    other: [
      { title: "Da riunione a piano d’azione", description: "Trasforma note disordinate in decisioni, responsabili, scadenze e un breve recap." },
      { title: "Condensatore di ricerca", description: "Riduci materiali lunghi a takeaway pratici e prossimi passi consigliati." },
      { title: "Generatore di memo decisionale", description: "Struttura opzioni, trade-off e una raccomandazione chiara per gli stakeholder." }
    ]
  }
};

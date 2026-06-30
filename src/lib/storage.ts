import { ASSESSMENT as DEFAULT_ASSESSMENT, type Chapter, type Question, type Answers } from "./assessment";
import { supabase } from "./supabase";

export const KEYS = {
  participant: "pq_participant",
  answers: "pq_answers",
  position: "pq_position",
  startedAt: "pq_startedAt",
  feedback: "pq_feedback",
  submittedId: "pq_submitted_id",
  archive: "pq_all_responses",
  customQuestions: "pq_custom_questions",
  adminOk: "pq_admin_ok",
} as const;

export type Participant = {
  fullName?: string;
  age?: string;
  gender?: string;
  email?: string;
  occupation?: string;
};

export function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / private mode */
  }
}

export function startTimerIfNeeded() {
  if (typeof window === "undefined") return;
  if (!localStorage.getItem(KEYS.startedAt)) {
    localStorage.setItem(KEYS.startedAt, String(Date.now()));
  }
}

export function getDurationMs(): number | null {
  if (typeof window === "undefined") return null;
  const s = localStorage.getItem(KEYS.startedAt);
  if (!s) return null;
  return Date.now() - Number(s);
}

export function clearProgress() {
  if (typeof window === "undefined") return;
  for (const k of [KEYS.participant, KEYS.answers, KEYS.position, KEYS.startedAt, KEYS.feedback, KEYS.submittedId]) {
    localStorage.removeItem(k);
  }
}

// ---------------- Question overrides (Supabase-backed) ----------------

export type CustomQuestionsMap = Record<string, Question[]>;

function mergeAssessment(overrides: CustomQuestionsMap): typeof DEFAULT_ASSESSMENT {
  if (!overrides || Object.keys(overrides).length === 0) return DEFAULT_ASSESSMENT;
  const chapters: Chapter[] = DEFAULT_ASSESSMENT.chapters.map((c) =>
    overrides[c.id] ? { ...c, questions: overrides[c.id] } : c,
  );
  return { ...DEFAULT_ASSESSMENT, chapters };
}

// Synchronous, instant version — used for first paint so the app never blocks.
// Falls back to defaults; gets upgraded once fetchAssessment() resolves.
export function loadAssessment(): typeof DEFAULT_ASSESSMENT {
  const overrides = readJSON<CustomQuestionsMap>(KEYS.customQuestions, {});
  return mergeAssessment(overrides);
}

// Async version — fetches the latest custom questions from Supabase,
// caches them locally, and returns the merged assessment.
export async function fetchAssessment(): Promise<typeof DEFAULT_ASSESSMENT> {
  const { data, error } = await supabase.from("questions").select("*");
  if (error || !data) {
    console.error("Failed to fetch questions from Supabase:", error?.message);
    return loadAssessment();
  }

  const overrides: CustomQuestionsMap = {};
  for (const row of data) {
    const chapterId = row.chapter_id as string;
    const question = row.data as Question;
    if (!overrides[chapterId]) overrides[chapterId] = [];
    overrides[chapterId].push(question);
  }

  writeJSON(KEYS.customQuestions, overrides);
  return mergeAssessment(overrides);
}

export async function saveCustomQuestions(map: CustomQuestionsMap) {
  writeJSON(KEYS.customQuestions, map);

  const allQuestions: { id: string; chapter_id: string; data: Question }[] = [];
  for (const [chapterId, questions] of Object.entries(map)) {
    for (const q of questions) {
      allQuestions.push({ id: q.id, chapter_id: chapterId, data: q });
    }
  }

  await supabase.from("questions").delete().neq("id", "");

  if (allQuestions.length > 0) {
    const { error } = await supabase.from("questions").insert(allQuestions);
    if (error) console.error("Failed to save questions to Supabase:", error.message);
  }
}

export async function resetCustomQuestions() {
  if (typeof window !== "undefined") localStorage.removeItem(KEYS.customQuestions);
  const { error } = await supabase.from("questions").delete().neq("id", "");
  if (error) console.error("Failed to reset questions in Supabase:", error.message);
}

export type { Answers };
// Centralized local persistence for PsychQuest.
// Everything lives in localStorage so progress survives reloads / Home button.

import { ASSESSMENT as DEFAULT_ASSESSMENT, type Chapter, type Question, type Answers } from "./assessment";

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

// ---------------- Question overrides ----------------

export type CustomQuestionsMap = Record<string, Question[]>; // chapterId -> questions list (replaces default)

export function loadAssessment(): typeof DEFAULT_ASSESSMENT {
  const overrides = readJSON<CustomQuestionsMap>(KEYS.customQuestions, {});
  if (!overrides || Object.keys(overrides).length === 0) return DEFAULT_ASSESSMENT;
  const chapters: Chapter[] = DEFAULT_ASSESSMENT.chapters.map((c) =>
    overrides[c.id] ? { ...c, questions: overrides[c.id] } : c,
  );
  return { ...DEFAULT_ASSESSMENT, chapters };
}

export function saveCustomQuestions(map: CustomQuestionsMap) {
  writeJSON(KEYS.customQuestions, map);
}

export function resetCustomQuestions() {
  if (typeof window !== "undefined") localStorage.removeItem(KEYS.customQuestions);
}

export type { Answers };
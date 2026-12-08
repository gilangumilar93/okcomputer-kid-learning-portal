import { PHONICS_LESSONS } from "@contracts/phonics";
import { SUBJECT_LABEL } from "@contracts/learning";

const SESSION_KEY = "kidspark.local-demo.session";
const KIDS_KEY = "kidspark.local-demo.kids";
const PROGRESS_KEY = "kidspark.local-demo.progress";

export const LOCAL_DEMO_SESSION_EVENT = "kidspark:local-demo-session";
export const LOCAL_DEMO_KIDS_EVENT = "kidspark:local-demo-kids";
export const LOCAL_DEMO_PROGRESS_EVENT = "kidspark:local-demo-progress";

export function isLocalDemoEnabled() {
  return import.meta.env.VITE_LOCAL_DEMO === "true";
}

export const localDemoUser = {
  id: 0,
  unionId: "local-demo-parent",
  name: "Demo Parent",
  avatar: "👨‍👩‍👧",
  role: "parent" as const,
};

export const localDemoAdmin = {
  id: -1,
  unionId: "local-demo-admin",
  name: "Demo Administrator",
  avatar: "🛡️",
  role: "admin" as const,
};

export const localDemoLessons = [
  {
    id: 1,
    subject: "math" as const,
    title: "Number Adventure",
    subtitle: "Practice addition up to 10",
    emoji: "🔢",
    questions: [
      { prompt: "What is 2 + 3?", visual: "🍎🍎 + 🍎🍎🍎", options: ["4", "5", "6"], answer: 1 },
      { prompt: "What is 4 + 1?", visual: "⭐️⭐️⭐️⭐️ + ⭐️", options: ["4", "5", "6"], answer: 1 },
    ],
  },
  {
    id: 2,
    subject: "english" as const,
    title: "Meet the Animals",
    subtitle: "Learn the names of familiar animals",
    emoji: "🐾",
    questions: [
      { prompt: "Which animal is a cat?", visual: "🐱", options: ["Cat", "Dog", "Bird"], answer: 0 },
      { prompt: "Which animal is a bird?", visual: "🐦", options: ["Fish", "Bird", "Rabbit"], answer: 1 },
    ],
  },
  {
    id: 3,
    subject: "science" as const,
    title: "Weather Watcher",
    subtitle: "Explore different kinds of weather",
    emoji: "🌦️",
    questions: [
      { prompt: "What do we usually carry when it rains?", visual: "🌧️", options: ["Umbrella", "Sunglasses", "Beach ball"], answer: 0 },
      { prompt: "What lights up Earth during the day?", visual: "☀️", options: ["Moon", "Sun", "Stars"], answer: 1 },
    ],
  },
  ...PHONICS_LESSONS.map((lesson, index) => ({ ...lesson, id: index + 4 })),
];

export type LocalDemoKid = {
  id: number;
  name: string;
  avatar: string;
  color: string;
};

function isLocalDemoKid(value: unknown): value is LocalDemoKid {
  if (!value || typeof value !== "object") return false;
  const kid = value as Record<string, unknown>;
  return Number.isInteger(kid.id) && typeof kid.name === "string" && typeof kid.avatar === "string";
}

const defaultKids: LocalDemoKid[] = [
  { id: 1, name: "Ava", avatar: "🧒", color: "bg-sky-200" },
  { id: 2, name: "Leo", avatar: "👧", color: "bg-amber-200" },
];

export function getLocalDemoUser() {
  if (!isLocalDemoEnabled() || typeof window === "undefined") return undefined;
  const role = window.localStorage.getItem(SESSION_KEY);
  if (!role) return undefined;
  return role === "admin" ? localDemoAdmin : localDemoUser;
}

export function startLocalDemoSession(role: "parent" | "admin" = "parent") {
  if (!isLocalDemoEnabled()) return;
  window.localStorage.setItem(SESSION_KEY, role);
  window.dispatchEvent(new Event(LOCAL_DEMO_SESSION_EVENT));
}

export function endLocalDemoSession() {
  if (!isLocalDemoEnabled()) return;
  window.localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(LOCAL_DEMO_SESSION_EVENT));
}

export function getLocalDemoKids(): LocalDemoKid[] {
  if (!isLocalDemoEnabled() || typeof window === "undefined") return [];

  try {
    const saved = window.localStorage.getItem(KIDS_KEY);
    if (!saved) return defaultKids;
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return defaultKids;

    const kids = parsed.filter(isLocalDemoKid);

    return kids.map((kid) => ({ ...kid, color: "bg-sky-200" }));
  } catch {
    return defaultKids;
  }
}

export function addLocalDemoKid(name: string, avatar: string) {
  if (!isLocalDemoEnabled()) return;
  const safeName = name.trim().slice(0, 20);
  if (!safeName) return;

  const kids = getLocalDemoKids();
  const kid: LocalDemoKid = {
    id: Math.max(0, ...kids.map((entry) => entry.id)) + 1,
    name: safeName,
    avatar: avatar.trim().slice(0, 8) || "👶",
    color: "bg-sky-200",
  };

  window.localStorage.setItem(KIDS_KEY, JSON.stringify([...kids, kid]));
  window.dispatchEvent(new Event(LOCAL_DEMO_KIDS_EVENT));
  return kid;
}

export type LocalDemoAttempt = {
  attemptId: string;
  kidId: number;
  lessonId: number;
  correct: number;
  total: number;
  completedAt: string;
};

function isLocalDemoAttempt(value: unknown): value is LocalDemoAttempt {
  if (!value || typeof value !== "object") return false;
  const attempt = value as Record<string, unknown>;
  return typeof attempt.attemptId === "string" && Number.isInteger(attempt.kidId) &&
    Number.isInteger(attempt.lessonId) && Number.isInteger(attempt.correct) &&
    Number.isInteger(attempt.total) && typeof attempt.completedAt === "string";
}

function readLocalDemoAttempts(): LocalDemoAttempt[] {
  if (!isLocalDemoEnabled() || typeof window === "undefined") return [];
  try {
    const saved = window.localStorage.getItem(PROGRESS_KEY);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isLocalDemoAttempt) : [];
  } catch {
    return [];
  }
}

export function getLocalDemoAttempts(kidId: number): LocalDemoAttempt[] {
  return readLocalDemoAttempts()
    .filter((attempt) => attempt.kidId === kidId)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
}

export function saveLocalDemoAttempt(input: Omit<LocalDemoAttempt, "completedAt">) {
  if (!isLocalDemoEnabled() || typeof window === "undefined") return;
  const attempts = readLocalDemoAttempts();
  if (attempts.some((attempt) => attempt.attemptId === input.attemptId)) return;
  attempts.push({ ...input, completedAt: new Date().toISOString() });
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(attempts));
  window.dispatchEvent(new Event(LOCAL_DEMO_PROGRESS_EVENT));
}

export function getLocalDemoLearningPlan(kidId: number) {
  const byLesson = new Map<number, { id: number; key: string | null; subject: keyof typeof SUBJECT_LABEL }>();
  for (const attempt of getLocalDemoAttempts(kidId)) {
    const lesson = localDemoLessons.find((entry) => entry.id === attempt.lessonId);
    if (!lesson) continue;
    const key = "curriculumKey" in lesson ? lesson.curriculumKey : null;
    byLesson.set(lesson.id, { id: lesson.id, key, subject: lesson.subject });
  }
  return { mode: "guided" as const, entries: [...byLesson.values()] };
}

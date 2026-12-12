export const ROBOT_PATH_KEY = "coding-robot-path";
export const FIX_ROBOT_KEY = "coding-fix-the-robot";
export const MODES = ["guided", "free"] as const;
export type LearningMode = (typeof MODES)[number];

export const TRACKS = {
  math: ["math-count-the-stars", "math-count-it-once", "math-one-for-each", "math-more-fewer-same", "math-join-groups", "math-snack-share"],
  english: ["english-hello-goodbye", "english-clap-tap-wave", "english-word-beats", "english-first-sounds", "english-rhyme-time", "english-sound-to-letter", "english-blend-the-sounds", "english-change-a-sound"],
  science: ["science-plant-detective", "science-window-weather-watch", "science-where-did-my-shadow-go", "science-which-one-bends", "science-push-and-pull"],
  coding: [ROBOT_PATH_KEY, FIX_ROBOT_KEY],
} satisfies Record<string, string[]>;

export const SUBJECT_LABEL = { math: "Math", english: "English", science: "Science", coding: "Coding for Kids" };

export function isTrackedLesson(key: string | null | undefined) {
  return !!key && Object.values(TRACKS).some((keys) => keys.includes(key));
}

export function lessonAccess(key: string | null | undefined, mode: LearningMode, completed: ReadonlySet<string>) {
  if (mode === "free" || !key || completed.has(key)) return true;
  for (const keys of Object.values(TRACKS)) {
    const level = keys.indexOf(key);
    if (level >= 1) return completed.has(keys[level - 1]);
  }
  return true;
}

export function starCount(completedIds: Iterable<number>) {
  return new Set(completedIds).size;
}

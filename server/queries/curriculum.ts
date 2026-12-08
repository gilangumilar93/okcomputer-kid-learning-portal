import type { LessonQuestion } from "../../db/schema.js";
import { PHONICS_LESSONS } from "../../contracts/phonics.js";
import { AGE_FIVE_LESSONS, type ParentGuide } from "./age-five.js";

export type CurriculumLesson = {
  curriculumKey: string;
  subject: "math" | "english" | "science";
  title: string;
  subtitle: string;
  emoji: string;
  sortOrder: number;
  questions: LessonQuestion[];
};

const parentGuides = new Map([...AGE_FIVE_LESSONS, ...PHONICS_LESSONS].map(({ curriculumKey, guide }) => [curriculumKey, guide]));

export function parentGuideFor(curriculumKey: string | null): ParentGuide | null {
  return curriculumKey ? parentGuides.get(curriculumKey) ?? null : null;
}

export const CURRICULUM: CurriculumLesson[] = [
  ...AGE_FIVE_LESSONS.map(({ guide, ...lesson }) => {
    void guide;
    return lesson;
  }),
  ...PHONICS_LESSONS.map(({ guide, ...lesson }) => {
    void guide;
    return lesson;
  }),
  {
    curriculumKey: "math-number-adventure",
    subject: "math",
    title: "Number Adventure",
    subtitle: "Practice addition up to 10",
    emoji: "🔢",
    sortOrder: 90,
    questions: [
      { prompt: "What is 2 + 3?", visual: "🍎🍎 + 🍎🍎🍎", options: ["4", "5", "6"], answer: 1 },
      { prompt: "What is 4 + 1?", visual: "⭐️⭐️⭐️⭐️ + ⭐️", options: ["4", "5", "6"], answer: 1 },
    ],
  },
  {
    curriculumKey: "english-meet-the-animals",
    subject: "english",
    title: "Meet the Animals",
    subtitle: "Learn the names of familiar animals",
    emoji: "🐾",
    sortOrder: 91,
    questions: [
      { prompt: "Which animal is a cat?", visual: "🐱", options: ["Cat", "Dog", "Bird"], answer: 0 },
      { prompt: "Which animal is a bird?", visual: "🐦", options: ["Fish", "Bird", "Rabbit"], answer: 1 },
    ],
  },
  {
    curriculumKey: "science-weather-watcher",
    subject: "science",
    title: "Weather Watcher",
    subtitle: "Explore different kinds of weather",
    emoji: "🌦️",
    sortOrder: 92,
    questions: [
      { prompt: "What do we usually carry when it rains?", visual: "🌧️", options: ["Umbrella", "Sunglasses", "Beach ball"], answer: 0 },
      { prompt: "What lights up Earth during the day?", visual: "☀️", options: ["Moon", "Sun", "Stars"], answer: 1 },
    ],
  },
];

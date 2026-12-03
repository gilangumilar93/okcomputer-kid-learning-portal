import type { LessonQuestion } from "@db/schema";

type CurriculumLesson = {
  curriculumKey: string;
  subject: "math" | "english" | "science";
  title: string;
  subtitle: string;
  emoji: string;
  sortOrder: number;
  questions: LessonQuestion[];
};

export const CURRICULUM: CurriculumLesson[] = [
  {
    curriculumKey: "math-number-adventure",
    subject: "math",
    title: "Number Adventure",
    subtitle: "Practice addition up to 10",
    emoji: "🔢",
    sortOrder: 1,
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
    sortOrder: 2,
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
    sortOrder: 3,
    questions: [
      { prompt: "What do we usually carry when it rains?", visual: "🌧️", options: ["Umbrella", "Sunglasses", "Beach ball"], answer: 0 },
      { prompt: "What lights up Earth during the day?", visual: "☀️", options: ["Moon", "Sun", "Stars"], answer: 1 },
    ],
  },
];

export type PhonicsQuestion = {
  prompt: string;
  spokenPrompt?: string;
  visual?: string;
  feedback?: string;
  options: string[];
  answer: number;
};

export type PhonicsLesson = {
  curriculumKey: string;
  subject: "english";
  title: string;
  subtitle: string;
  emoji: string;
  sortOrder: number;
  questions: PhonicsQuestion[];
  guide: { minutes: number; goal: string; activity: string };
};

export const PHONICS_LESSONS: PhonicsLesson[] = [
  {
    curriculumKey: "english-sound-to-letter",
    subject: "english",
    title: "Sound to Letter",
    subtitle: "Connect familiar beginning sounds with the letters m and s.",
    emoji: "🔤",
    sortOrder: 27,
    questions: [
      {
        prompt: "Which letter starts the word “moon”?",
        spokenPrompt: "Which letter starts the word moon? M, S, or T?",
        visual: "🌙",
        options: ["M", "S", "T"],
        answer: 0,
        feedback: "Moon starts with mmm. The letter M can show that sound.",
      },
      {
        prompt: "Which word starts with the mmm sound?",
        spokenPrompt: "Which word starts with mmm? Map, sun, or fish?",
        options: ["Map", "Sun", "Fish"],
        answer: 0,
        feedback: "Map starts with mmm, just like moon and milk.",
      },
      {
        prompt: "Which word starts with the sss sound?",
        spokenPrompt: "Which word starts with sss? Moon, sun, or map?",
        options: ["Moon", "Sun", "Map"],
        answer: 1,
        feedback: "Sun starts with sss. The letter S can show that sound.",
      },
    ],
    guide: {
      minutes: 6,
      goal: "Connect the familiar mmm and sss sounds to the letters M and S.",
      activity: "Point to a moon picture and say “mmm-oon.” Trace a large M in the air together. Then say “sss-un” and trace an S. The child can point, copy the sound, or answer in another language.",
    },
  },
  {
    curriculumKey: "english-blend-the-sounds",
    subject: "english",
    title: "Blend the Sounds",
    subtitle: "Put three spoken sounds together to hear a short word.",
    emoji: "🗣️",
    sortOrder: 28,
    questions: [
      {
        prompt: "Blend mmm, a, p. Which word do you hear?",
        spokenPrompt: "Listen: mmm ... a ... p. Blend the sounds. Map, sun, or sit?",
        options: ["Map", "Sun", "Sit"],
        answer: 0,
        feedback: "Mmm-a-p makes map. Say the sounds slowly, then a little faster.",
      },
      {
        prompt: "Blend sss, i, t. Which word do you hear?",
        spokenPrompt: "Listen: sss ... i ... t. Blend the sounds. Sit, map, or sun?",
        options: ["Sit", "Map", "Sun"],
        answer: 0,
        feedback: "Sss-i-t makes sit. You can stretch the first sound.",
      },
      {
        prompt: "Blend sss, u, n. Which word do you hear?",
        spokenPrompt: "Listen: sss ... u ... n. Blend the sounds. Sun, sit, or map?",
        options: ["Sun", "Sit", "Map"],
        answer: 0,
        feedback: "Sss-u-n makes sun. Put the sounds close together.",
      },
    ],
    guide: {
      minutes: 6,
      goal: "Blend three spoken sounds into a short word.",
      activity: "Use a slow, gentle voice: “mmm ... a ... p.” Slide three fingers together as you say “map.” Try “sit” and “sun.” Keep it playful; adults can model the sounds and children can listen or join in.",
    },
  },
  {
    curriculumKey: "english-change-a-sound",
    subject: "english",
    title: "Change a Sound",
    subtitle: "Hear how changing the first sound can make a new word.",
    emoji: "🔁",
    sortOrder: 29,
    questions: [
      {
        prompt: "Change the first sound in “map” from mmm to t. What word do you make?",
        spokenPrompt: "Say map. Change mmm to t. What word do you make? Tap, map, or sun?",
        options: ["Tap", "Map", "Sun"],
        answer: 0,
        feedback: "Changing mmm to t makes tap.",
      },
      {
        prompt: "Change the first sound in “sun” from sss to rrr. What word do you make?",
        spokenPrompt: "Say sun. Change sss to rrr. What word do you make? Run, sun, or sit?",
        options: ["Run", "Sun", "Sit"],
        answer: 0,
        feedback: "Changing sss to rrr makes run.",
      },
      {
        prompt: "Change the first sound in “sit” from sss to fff. What word do you make?",
        spokenPrompt: "Say sit. Change sss to fff. What word do you make? Fit, sit, or fin?",
        options: ["Fit", "Sit", "Fin"],
        answer: 0,
        feedback: "Changing sss to fff makes fit.",
      },
    ],
    guide: {
      minutes: 6,
      goal: "Notice that changing one first sound can make a new word.",
      activity: "Say “map” and “tap” slowly. Ask what changed at the start. Try “sun” and “run.” Keep the focus on hearing and playing with sounds; spelling is optional.",
    },
  },
];

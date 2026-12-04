export const COUNT_STARS_KEY = "math-count-the-stars";

export type StarRound = { count: number; prompt: string; options: string[]; answer: number };

export const COUNT_STARS_ROUNDS: StarRound[] = [
  {
    "count": 2,
    "prompt": "How many stars?",
    "options": [
      "1",
      "2",
      "3"
    ],
    "answer": 1
  },
  {
    "count": 3,
    "prompt": "How many stars?",
    "options": [
      "4",
      "2",
      "3"
    ],
    "answer": 2
  },
  {
    "count": 5,
    "prompt": "How many stars?",
    "options": [
      "5",
      "4",
      "3"
    ],
    "answer": 0
  }
];

type RoundState = { tapped: number[]; firstChoice: number | null; tried: boolean; solved: boolean };
type RoundAction = { type: "tap" | "answer"; index: number };

export function beginStarRound(): RoundState {
  return { tapped: [], firstChoice: null, tried: false, solved: false };
}

export function countStarsAction(round: StarRound, state: RoundState, { type, index }: RoundAction): RoundState {
  if (state.solved || !Number.isInteger(index) || index < 0) return state;
  if (type === "tap") {
    if (index >= round.count || state.tapped.includes(index)) return state;
    return { ...state, tapped: [...state.tapped, index] };
  }
  if (state.tapped.length < round.count || index >= round.options.length) return state;
  return { ...state, firstChoice: state.firstChoice ?? index, tried: true, solved: index === round.answer };
}

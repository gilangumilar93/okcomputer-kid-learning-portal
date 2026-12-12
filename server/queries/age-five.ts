import type { CurriculumLesson } from "./curriculum.js";

export type ParentGuide = { minutes: number; goal: string; activity: string };

export const AGE_FIVE_LESSONS: (CurriculumLesson & { guide: ParentGuide })[] = [
  {
    "curriculumKey": "math-count-it-once",
    "subject": "math",
    "title": "Count It Once",
    "subtitle": "Touch each object once and use the last number to say how many.",
    "emoji": "🔢",
    "sortOrder": 10,
    "questions": [
      {
        "prompt": "After touching the first towel and saying “one,” what comes next?",
        "options": [
          "One",
          "Two",
          "Three"
        ],
        "answer": 1,
        "feedback": "Say one new number for each towel you touch."
      },
      {
        "prompt": "You counted one, two, three, four. How many towels are there?",
        "options": [
          "Three",
          "Five",
          "Four"
        ],
        "answer": 2,
        "feedback": "The last number tells you how many altogether."
      },
      {
        "prompt": "Three towels were spread out. None came or went. How many now?",
        "options": [
          "Three",
          "Four",
          "Two"
        ],
        "answer": 0,
        "feedback": "Moving the towels didn’t change how many there were."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Touch each object once and use the last number to say how many.",
      "activity": "Lay three folded towels in a line. “Touch each towel once: one, two, three. Three tells us how many altogether.” Let your child move five towels into a new row, one per count. Spread the towels out and count again together."
    }
  },
  {
    "curriculumKey": "math-one-for-each",
    "subject": "math",
    "title": "One for Each",
    "subtitle": "Match one item to each object and notice what is left.",
    "emoji": "🛋️",
    "sortOrder": 11,
    "questions": [
      {
        "prompt": "Two cushions need one shirt each. How many shirts are needed?",
        "options": [
          "One",
          "Three",
          "Two"
        ],
        "answer": 2,
        "feedback": "Each cushion gets one."
      },
      {
        "prompt": "Three cushions, two shirts. How many cushions still need a shirt?",
        "options": [
          "One",
          "Two",
          "None"
        ],
        "answer": 0,
        "feedback": "Only two cushions have shirts."
      },
      {
        "prompt": "Two cushions each got one shirt. You started with three shirts. How many are left over?",
        "options": [
          "None",
          "One",
          "Two"
        ],
        "answer": 1,
        "feedback": "The third shirt doesn’t have a cushion."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Match one item to each object and notice what is left.",
      "activity": "Give each of two cushions one folded shirt. “One here, one there. Every cushion has one.” Try three cushions and two shirts. Ask which cushion still needs a shirt. Then try two cushions and three shirts."
    }
  },
  {
    "curriculumKey": "math-more-fewer-same",
    "subject": "math",
    "title": "More, Fewer, or the Same?",
    "subtitle": "Compare groups by pairing or counting, not by the size of the objects.",
    "emoji": "⚖️",
    "sortOrder": 12,
    "questions": [
      {
        "prompt": "Three towels and two shirts. Which group has more?",
        "options": [
          "Shirts",
          "Towels",
          "Same number"
        ],
        "answer": 1,
        "feedback": "Three is more than two."
      },
      {
        "prompt": "Two cushions and three towels. Which group has fewer?",
        "options": [
          "Cushions",
          "Towels",
          "Same number"
        ],
        "answer": 0,
        "feedback": "Two is fewer than three."
      },
      {
        "prompt": "Two large cushions and two little towels. Which group has more items?",
        "options": [
          "Cushions",
          "Towels",
          "Same number"
        ],
        "answer": 2,
        "feedback": "The items differ in size, but both groups have two."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Compare groups by pairing or counting, not by the size of the objects.",
      "activity": "Pair three towels with two shirts. “One towel has no partner. There are more towels.” Compare two cushions and two towels, then add a towel. Spread the cushions apart and see whether that changes the count."
    }
  },
  {
    "curriculumKey": "math-join-groups",
    "subject": "math",
    "title": "Put the Groups Together",
    "subtitle": "Join two groups and count the total up to five.",
    "emoji": "➕",
    "sortOrder": 13,
    "questions": [
      {
        "prompt": "One cushion and one more. How many altogether?",
        "options": [
          "Two",
          "One",
          "Three"
        ],
        "answer": 0,
        "feedback": "Count both cushions."
      },
      {
        "prompt": "Two shirts plus two shirts. How many altogether?",
        "options": [
          "Two",
          "Three",
          "Four"
        ],
        "answer": 2,
        "feedback": "Count both groups together."
      },
      {
        "prompt": "Three towels plus two towels. How many altogether?",
        "options": [
          "Four",
          "Five",
          "Three"
        ],
        "answer": 1,
        "feedback": "Count the three you had and the two you added."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Join two groups and count the total up to five.",
      "activity": "Put two folded shirts by one other shirt. “Let’s slide them together. One, two, three. Three shirts altogether.” Try one towel plus two more, then two plus two. Let your child count from one each time."
    }
  },
  {
    "curriculumKey": "science-plant-detective",
    "subject": "science",
    "title": "Plant Detective",
    "subtitle": "Notice a plant part and say one thing plants need.",
    "emoji": "🌱",
    "sortOrder": 14,
    "questions": [
      {
        "prompt": "Which one is alive?",
        "options": [
          "A chair",
          "A potted plant",
          "A pencil"
        ],
        "answer": 1,
        "feedback": "A plant grows and needs water and light."
      },
      {
        "prompt": "Which plant part were we looking at?",
        "options": [
          "A wheel",
          "A button",
          "A leaf"
        ],
        "answer": 2,
        "feedback": "Leaves come in different shapes."
      },
      {
        "prompt": "What does a plant need?",
        "options": [
          "Water",
          "A toy car",
          "A shoe"
        ],
        "answer": 0,
        "feedback": "Plants need water to live."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Notice a plant part and say one thing plants need.",
      "activity": "Observe a familiar houseplant without touching or tasting it, or use a picture. “A plant is alive. It grows and needs light and water.” Point to a leaf and trace its outline in the air. Compare two leaves by color, shape, or size."
    }
  },
  {
    "curriculumKey": "science-window-weather-watch",
    "subject": "science",
    "title": "Window Weather Watch",
    "subtitle": "Describe weather using something you can see.",
    "emoji": "🌦️",
    "sortOrder": 15,
    "questions": [
      {
        "prompt": "Leaves are moving outside. What might be blowing?",
        "options": [
          "A pencil",
          "Paint",
          "Wind"
        ],
        "answer": 2,
        "feedback": "Moving leaves can be a clue."
      },
      {
        "prompt": "What are drops of water falling from the sky called?",
        "options": [
          "Rain",
          "Smoke",
          "Dust"
        ],
        "answer": 0,
        "feedback": "Rain falls from clouds in drops."
      },
      {
        "prompt": "Which tells what you see?",
        "options": [
          "“I like sunny days”",
          "“I see dark clouds”",
          "“I wish it would rain.”"
        ],
        "answer": 1,
        "feedback": "That’s an observation."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Describe weather using something you can see.",
      "activity": "Stand safely on the floor by a closed window. Don’t look at the sun. “Moving leaves can be a clue that wind is blowing.” Look for moving leaves, clouds, or raindrops. Finish a sentence together: “I see ___.”"
    }
  },
  {
    "curriculumKey": "science-where-did-my-shadow-go",
    "subject": "science",
    "title": "Where Did My Shadow Go?",
    "subtitle": "Predict what happens when something moves out of the light.",
    "emoji": "🔦",
    "sortOrder": 16,
    "questions": [
      {
        "prompt": "What did the cardboard block?",
        "options": [
          "Light",
          "A sound",
          "A smell"
        ],
        "answer": 0,
        "feedback": "The blocked light made a shadow."
      },
      {
        "prompt": "Where did we see the shadow?",
        "options": [
          "In the flashlight",
          "On the wall",
          "In a drawer"
        ],
        "answer": 1,
        "feedback": "The dark shape appeared where less light reached it."
      },
      {
        "prompt": "What happened when the cardboard moved out of the beam?",
        "options": [
          "It turned green",
          "It became a sound",
          "It went away"
        ],
        "answer": 2,
        "feedback": "Light reached that spot again."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Predict what happens when something moves out of the light.",
      "activity": "An adult points a flashlight at a wall, never at anyone’s face. Keep the room bright enough to see. Hold large cardboard in the beam, then move it aside. “A shadow appears when something blocks light. What will happen when we move the cardboard?”"
    }
  },
  {
    "curriculumKey": "science-which-one-bends",
    "subject": "science",
    "title": "Which One Bends?",
    "subtitle": "Compare two objects using the same gentle test.",
    "emoji": "🥄",
    "sortOrder": 17,
    "questions": [
      {
        "prompt": "Which bent easily?",
        "options": [
          "The table",
          "The wooden spoon",
          "The towel"
        ],
        "answer": 2,
        "feedback": "Cloth can bend and fold."
      },
      {
        "prompt": "How did we compare them?",
        "options": [
          "Gently tried to bend both",
          "Only looked at the spoon",
          "Counted letters"
        ],
        "answer": 0,
        "feedback": "The same test lets us compare."
      },
      {
        "prompt": "Why is it useful that the spoon keeps its shape?",
        "options": [
          "To turn into cloth",
          "To stir",
          "To grow"
        ],
        "answer": 1,
        "feedback": "A firm spoon can push through food."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Compare two objects using the same gentle test.",
      "activity": "Get a clean cloth towel and a smooth wooden spoon. Gently try to bend each with two hands. Don’t force the spoon. “The towel bends. The spoon keeps its shape, which helps it stir.”"
    }
  },
  {
    "curriculumKey": "english-hello-goodbye",
    "subject": "english",
    "title": "Hello and Goodbye",
    "subtitle": "Use a greeting when someone arrives and a goodbye when they leave.",
    "emoji": "👋",
    "sortOrder": 18,
    "questions": [
      {
        "prompt": "The puppet just came in. What can you say?",
        "options": [
          "Hello",
          "Goodbye",
          "Thank you"
        ],
        "answer": 0,
        "feedback": "That’s how you greet someone."
      },
      {
        "prompt": "The puppet is leaving. What can you say?",
        "options": [
          "Thank you",
          "Goodbye",
          "Hello"
        ],
        "answer": 1,
        "feedback": "Say it when someone leaves."
      },
      {
        "prompt": "I say “Hello!” What greets me back?",
        "options": [
          "Goodbye",
          "Thank you",
          "Hello"
        ],
        "answer": 2,
        "feedback": "You can say the greeting back."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Use a greeting when someone arrives and a goodbye when they leave.",
      "activity": "Let a hand puppet peek out. “Hello!” Wave. Hide it. “Goodbye!” Take turns moving the puppet and choosing the word. A wave counts as participation."
    }
  },
  {
    "curriculumKey": "english-clap-tap-wave",
    "subject": "english",
    "title": "Clap, Tap, Wave",
    "subtitle": "Hear and act on three English action words.",
    "emoji": "👏",
    "sortOrder": 19,
    "questions": [
      {
        "prompt": "“Tap your knee.” What do your fingers touch?",
        "options": [
          "Head",
          "Knee",
          "Nose"
        ],
        "answer": 1,
        "feedback": "Touch it gently."
      },
      {
        "prompt": "“Wave your hand.” What does your hand do?",
        "options": [
          "Touches your knee",
          "Claps",
          "Moves side to side"
        ],
        "answer": 2,
        "feedback": "That’s a wave."
      },
      {
        "prompt": "“Clap your hands.” What comes together?",
        "options": [
          "Two hands",
          "Hand and knee",
          "Hand and nose"
        ],
        "answer": 0,
        "feedback": "They meet to make a clap."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Hear and act on three English action words.",
      "activity": "Model “clap your hands,” “tap your knee,” and “wave your hand.” Say them again in a new order without modeling. Let your child be the leader. The movements can be small and seated."
    }
  },
  {
    "curriculumKey": "english-word-beats",
    "subject": "english",
    "title": "Clap the Word Beats",
    "subtitle": "Hear one, two, or three syllables in a spoken word.",
    "emoji": "🎵",
    "sortOrder": 20,
    "questions": [
      {
        "prompt": "“Fish.” How many beats?",
        "options": [
          "Two",
          "Three",
          "One"
        ],
        "answer": 2,
        "feedback": "One word beat, one clap."
      },
      {
        "prompt": "“Apple.” How many beats?",
        "options": [
          "Two",
          "One",
          "Three"
        ],
        "answer": 0,
        "feedback": "Ap-ple."
      },
      {
        "prompt": "“Banana.” How many beats?",
        "options": [
          "One",
          "Three",
          "Two"
        ],
        "answer": 1,
        "feedback": "Ba-na-na."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Hear one, two, or three syllables in a spoken word.",
      "activity": "Say “sun” and clap once. “Rain-bow,” twice. “Ba-na-na,” three times. Try “fish,” “apple,” and “banana.” The child can tap instead. Try a favorite Indonesian word together."
    }
  },
  {
    "curriculumKey": "english-first-sounds",
    "subject": "english",
    "title": "Sound Detectives",
    "subtitle": "Hear the first sound in a word, without needing to read.",
    "emoji": "🔍",
    "sortOrder": 21,
    "questions": [
      {
        "prompt": "Which starts like “moon”?",
        "options": [
          "Sun",
          "Milk",
          "Fish"
        ],
        "answer": 1,
        "feedback": "Moon and milk start with mmm."
      },
      {
        "prompt": "Which starts like “sun”?",
        "options": [
          "Soup",
          "Map",
          "Dog"
        ],
        "answer": 0,
        "feedback": "Sun and soup start with sss."
      },
      {
        "prompt": "Which starts like “map”?",
        "options": [
          "Cat",
          "Sock",
          "Moon"
        ],
        "answer": 2,
        "feedback": "Map and moon start with mmm."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Hear the first sound in a word, without needing to read.",
      "activity": "Stretch the first sounds in “mmm-oon” and “sss-un.” Say “milk” and “soup” the same way. Touch your tummy for mmm and move a finger like a snake for sss. Focus on the sound, not the letter name."
    }
  },
  {
    "curriculumKey": "math-snack-share",
    "subject": "math",
    "title": "Snack Share",
    "subtitle": "Take away objects and count how many are left.",
    "emoji": "🍎",
    "sortOrder": 24,
    "questions": [
      {
        "prompt": "Three paper apples. Give one away. How many are left?",
        "options": [
          "One",
          "Two",
          "Three"
        ],
        "answer": 1,
        "feedback": "Move one away. Count the two that are still there."
      },
      {
        "prompt": "Four paper apples. Give two away. How many are left?",
        "options": [
          "Two",
          "Three",
          "Four"
        ],
        "answer": 0,
        "feedback": "Move two away, then touch and count the two left."
      },
      {
        "prompt": "Five paper apples. Give two away. How many are left?",
        "options": [
          "Two",
          "Four",
          "Three"
        ],
        "answer": 2,
        "feedback": "Count only the apples still on your side. There are three."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Take away objects and count how many are left.",
      "activity": "Cut five large apple shapes from paper. Ask your child to slide the apples they give away to the other side of the table, then count the ones left. Try the same problem with the apples spread apart."
    }
  },
  {
    "curriculumKey": "english-rhyme-time",
    "subject": "english",
    "title": "Rhyme Time",
    "subtitle": "Listen for words that end with the same sound.",
    "emoji": "🎵",
    "sortOrder": 25,
    "questions": [
      {
        "prompt": "Listen: cat. Which word rhymes with cat?",
        "options": [
          "Sun",
          "Cup",
          "Hat"
        ],
        "answer": 2,
        "feedback": "Cat and hat end with the same sound."
      },
      {
        "prompt": "Listen: bed. Which word rhymes with bed?",
        "options": [
          "Red",
          "Fish",
          "Moon"
        ],
        "answer": 0,
        "feedback": "Say bed and red aloud. Hear the same ending."
      },
      {
        "prompt": "Listen: frog. Which word rhymes with frog?",
        "options": [
          "Tree",
          "Log",
          "Ball"
        ],
        "answer": 1,
        "feedback": "Frog and log rhyme. The start can be different."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Listen for words that end with the same sound.",
      "activity": "Read the words aloud without showing the screen first. Say “cat, hat” and stretch the ending gently. Then ask which word sounds like the end of “bed.” Let your child listen again, point, or say the word."
    }
  },
  {
    "curriculumKey": "science-push-and-pull",
    "subject": "science",
    "title": "Push and Pull",
    "subtitle": "Try a gentle push and pull and compare what moves.",
    "emoji": "🚗",
    "sortOrder": 26,
    "questions": [
      {
        "prompt": "You move a toy away with your hand. What did you do?",
        "options": [
          "Pushed it",
          "Pulled it",
          "Left it still"
        ],
        "answer": 0,
        "feedback": "A push can move a toy away from you."
      },
      {
        "prompt": "You bring the toy closer with your hand. What did you do?",
        "options": [
          "Pushed it",
          "Pulled it",
          "Let it sit"
        ],
        "answer": 1,
        "feedback": "A pull can bring something closer."
      },
      {
        "prompt": "What should stay the same when you compare two pushes?",
        "options": [
          "Change the toy",
          "Change the floor",
          "Use the same toy on the same floor"
        ],
        "answer": 2,
        "feedback": "If only the push changes, it is easier to compare what happened."
      }
    ],
    "guide": {
      "minutes": 6,
      "goal": "Try a gentle push and pull and compare what moves.",
      "activity": "On a clear level floor, use one large toy that rolls. Predict what will happen with a gentle push. Try two gentle pushes of different strengths from the same line. Compare where the toy stops, then pull it back by hand. Keep the same toy and floor."
    }
  },
];

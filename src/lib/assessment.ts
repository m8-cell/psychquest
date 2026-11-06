import forest from "@/assets/scene-forest.jpg";
import lake from "@/assets/scene-lake.jpg";
import mountain from "@/assets/scene-mountain.jpg";
import cottage from "@/assets/scene-cottage.jpg";

export type LikertQ = {
  id: string;
  type: "likert";
  prompt: string;
  scale: { value: number; label: string }[];
};
export type ChoiceQ = {
  id: string;
  type: "choice";
  prompt: string;
  options: string[];
};
export type TextQ = {
  id: string;
  type: "text";
  prompt: string;
  placeholder?: string;
};
export type Question = LikertQ | ChoiceQ | TextQ;

export type Chapter = {
  id: string;
  title: string;
  subtitle: string;
  scene: string;
  questions: Question[];
};

const LIKERT_5 = [
  { value: 1, label: "Strongly Disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly Agree" },
];

export const ASSESSMENT: { title: string; intro: string; chapters: Chapter[] } = {
  title: "The Wandering Path",
  intro:
    "A quiet journey of reflection. Take your time. There are no right or wrong answers — only what feels true for you today.",
  chapters: [
    {
      id: "forest",
      title: "Chapter I — The Whispering Woods",
      subtitle: "Where you begin to notice the kinds of violent scenes you encounter",
      scene: forest,
      questions: [
        { id: "f1", type: "likert", prompt: "I generally feel calm and at ease.", scale: LIKERT_5 },
        { id: "f2", type: "likert", prompt: "I find joy in small everyday moments.", scale: LIKERT_5 },
        {
          id: "f3",
          type: "choice",
          prompt: "When the day grows heavy, I most often…",
          options: ["Talk to someone I trust", "Take time alone to rest", "Distract myself with a task", "Sit with the feeling"],
        },
      ],
    },
    {
      id: "lake",
      title: "Chapter II — The Mirror Lake",
      subtitle: "Where you reflect on difficult events you encounter through social media.",
      scene: lake,
      questions: [
        { id: "l1", type: "likert", prompt: "I feel understood by the people close to me.", scale: LIKERT_5 },
        { id: "l2", type: "likert", prompt: "It is easy for me to ask for help when I need it.", scale: LIKERT_5 },
        {
          id: "l3",
          type: "text",
          prompt: "Name one person or place that feels safe to you.",
          placeholder: "Type a few words…",
        },
      ],
    },
    {
      id: "mountain",
      title: "Chapter III — The Starlit Ridge",
      subtitle: "Where you notice the impact of words ,actions and experinces shown in the media.",
      scene: mountain,
      questions: [
        { id: "m1", type: "likert", prompt: "I have a clear sense of what is important to me.", scale: LIKERT_5 },
        {
          id: "m2",
          type: "choice",
          prompt: "Which value feels most alive in you right now?",
          options: ["Kindness", "Curiosity", "Courage", "Calm", "Creativity"],
        },
        {
          id: "m3",
          type: "text",
          prompt: "If the next season went well, what would be different?",
          placeholder: "Share a wish, big or small…",
        },
      ],
    },
  ],
};

export type Answers = Record<string, string | number>;

// Practice puzzles: 10 at a time from the question bank (backend/practice).
/** The grades the bank has puzzles for. */
export const PUZZLE_GRADES: readonly string[] = ["K", "1", "2", "3", "4", "5", "6", "7"];

export type CardData = { id: string; text?: string; picture?: string; pictureNote?: string };

/** One question as the browser gets it. The right answer never comes with it. */
export type PracticeQuestion = {
  prompt: string;
  say: string;
  // What to say for each card, in the order the cards are listed.
  sayCards?: string[];
  element: string;
  // Each element reads its own settings (components/practice/boards).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setup: any;
  accept?: string;
  picture?: string;
  pictureAlt?: string;
};
export type PracticePuzzle =
  | { id: string; finished: true; position: number; total: number }
  | { id: string; finished: false; position: number; total: number; grade: string; question: PracticeQuestion };

export type PracticeHome = {
  card:
    | { kind: "start" }
    | { kind: "resume"; testId: string; topic: string; left: number }
    | { kind: "again"; topicId: string; topic: string }
    | null;
  // Puzzles a parent sent, newest first.
  sent: { id: string; unit: string; left: number }[];
};
export type PracticeGrades = { yourGrade: string; grades: { key: string; label: string }[] };
export type PracticeTopics = {
  yourGrade: string;
  grade: string;
  label: string;
  unfinished: { id: string; kind: string; topicId: string | null; topic: string } | null;
  units: {
    id: string;
    name: string;
    topics: { id: string; name: string; example: string | null; score: number | null }[];
  }[];
};
export type PracticeResults = {
  id: string;
  kind: "topic" | "spot" | "unit";
  score: number;
  total: number;
  topic: string;
  knows: string[];
  learnNext: string | null;
  lesson: { state: "building" | "ready" | "tomorrow"; topic: string; id: string | null } | null;
  game: { skillId: string; title: string; topic: string } | null;
  more: { topicId: string; topic: string; easier: boolean } | null;
};
export type PracticeAnswer = {
  position: number;
  prompt: string;
  picture: string | null;
  pictureAlt: string | null;
  result: "right" | "wrong" | "not_learned";
  said: string | null;
  answer: string;
};
export type ParentTests = {
  name: string;
  grade: string;
  // Whether the child's own grade has practice tests.
  ownGrade: boolean;
  // All finished tests, also those not in the list below.
  finishedTotal: number;
  grades: { key: string; label: string }[];
  waiting: number;
  mostWaiting: number;
  units: { id: string; name: string; topics: string[]; sentTestId: string | null; answered: number }[];
  finished: {
    id: string;
    title: string;
    score: number;
    total: number;
    finishedAt: number;
    sentByParent: boolean;
  }[];
};
export type ParentTest = {
  id: string;
  name: string;
  title: string;
  kind: string;
  score: number;
  total: number;
  finishedAt: number;
  sentByParent: boolean;
  topics: { topic: string; right: number; asked: number }[];
  // Left out when nothing was missed.
  doing: {
    skills: { id: string; name: string; status: import("./learning-types").LearningStatus }[];
    lesson: { state: "building" | "ready" | "tomorrow" | "failed"; id: string | null; watchedAt: number | null } | null;
    game: { title: string; playedAt: number | null } | null;
    checkAgainAt: number | null;
  } | null;
  answers: PracticeAnswer[];
};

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
  // `part` of `parts`: only in a check-up over a whole grade.
  | { id: string; finished: false; position: number; total: number; grade: string; question: PracticeQuestion; part?: number; parts?: number };

export type PracticeHome = {
  card:
    | { kind: "start" }
    | { kind: "resume"; testId: string; topic: string; left: number; part?: number; parts?: number }
    // A check-up over a whole grade, between two of its parts.
    | { kind: "checkup"; grade: string; topic: string; part: number; parts: number }
    | { kind: "again"; topicId: string; topic: string }
    | null;
  // Puzzles a parent sent, newest first. One with a grade is a check-up over that grade: it is started by the grade.
  sent: { id: string; unit: string; left: number; grade?: string; part?: number; parts?: number }[];
  // The check-up to offer: the child's grade has one and they haven't done it lately.
  checkUp: { grade: string; label: string } | null;
};
/** "Show what you know" on the page of a grade: not started, under way (`part` is the one that is next or half done), or done. */
export type CheckUpStatus =
  | { state: "start" | "open"; part: number; parts: number; left: number }
  | { state: "done"; part: number; parts: number; left: number; known: number; topics: number; finishedAt: number; testId: string };
/** What a check-up says about one topic. null: it was not asked. */
export type TopicState = "know" | "almost" | "learn" | "new" | null;
export type PracticeGrades = { yourGrade: string; grades: { key: string; label: string }[] };
export type PracticeTopics = {
  yourGrade: string;
  grade: string;
  label: string;
  unfinished: { id: string; kind: string; topicId: string | null; topic: string } | null;
  checkUp: CheckUpStatus;
  units: {
    id: string;
    name: string;
    topics: { id: string; name: string; example: string | null; score: number | null }[];
  }[];
};
export type PracticeResults = {
  id: string;
  kind: "topic" | "spot" | "unit" | "grade";
  score: number;
  total: number;
  topic: string;
  knows: string[];
  learnNext: string | null;
  lesson: { state: "building" | "ready" | "tomorrow"; topic: string; id: string | null } | null;
  game: { skillId: string; title: string; topic: string } | null;
  more: { topicId: string; topic: string; easier: boolean } | null;
  // Only for a check-up: the game on the skill this one part found, for after its lesson.
  partGame?: { skillId: string; title: string; topic: string } | null;
  // Only for a check-up. `score` and `total` then count topics of the grade, and everything but the parts stays empty until it is done.
  checkUp?: {
    grade: string;
    label: string;
    part: number;
    parts: number;
    done: boolean;
    // A parent took it back, or it was left for too long.
    over: boolean;
    lessons: { state: "building" | "ready" | "tomorrow"; topic: string; id: string | null }[];
    units: { id: string; name: string; topics: { id: string; name: string; state: TopicState }[] }[];
    earlier: { id: string; name: string; state: TopicState; grade: string }[];
  };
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
  // The check-up over the whole grade. `id` is set while one is waiting or under way.
  checkUp: { title: string; topics: number; parts: number; total: number; id: string | null; sentByParent: boolean; answered: number };
  units: { id: string; name: string; topics: string[]; sentTestId: string | null; answered: number }[];
  finished: {
    id: string;
    title: string;
    score: number;
    total: number;
    finishedAt: number;
    sentByParent: boolean;
    // A check-up: `score` of `total` counts topics, and it is listed from its first finished part on.
    parts: { done: number; of: number; over: boolean } | null;
  }[];
};
type DoingLesson = { state: "building" | "ready" | "tomorrow" | "failed"; id: string | null; watchedAt: number | null };
type CheckUpLine = { topic: string; right: number; asked: number; state: TopicState; grade?: string };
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
    // In a check-up every skill has its own lesson, or none.
    skills: { id: string; name: string; status: import("./learning-types").LearningStatus; lesson?: DoingLesson | null }[];
    lesson: DoingLesson | null;
    game: { title: string; playedAt: number | null } | null;
    checkAgainAt: number | null;
  } | null;
  answers: PracticeAnswer[];
  checkUp: { part: number; parts: number; over: boolean; units: { name: string; topics: CheckUpLine[] }[]; earlier: CheckUpLine[] } | null;
};

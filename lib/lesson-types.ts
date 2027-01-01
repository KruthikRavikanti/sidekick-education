// A short lesson made from one problem on a child's own page.
export type LessonCard = {
  id: string;
  title: string;
  skill: string | null;
  // Which problem it is about, in the child's words: "Number 4 from your math page".
  problem: string;
  minutes: number;
};
export type LessonSuggestionData = {
  enabled: boolean;
  state: "off" | "none" | "building" | "ready";
  // Why there is no lesson now. "analysis_pending": the page is still being read, look again. "daily_limit": today's
  // lessons are used up, and this page's is kept for tomorrow. "nothing_to_teach": this page needs none.
  reason: "analysis_pending" | "analysis_failed" | "daily_limit" | "nothing_to_teach" | null;
  lesson: LessonCard | null;
  canRequest: boolean;
};
// The child's own lessons on their home screen, beside the games to keep practicing.
export type LessonPractice = {
  enabled: boolean;
  // `watched`: they have watched it to the end at least once.
  items: (LessonCard & { watched: boolean })[];
};
export type LessonView = LessonCard & {
  // Where it came from: an upload, or a finished set of practice puzzles.
  uploadId: string | null;
  practiceTestId: string | null;
  skillId: string;
  messageToken: string;
  frameVersion: string;
};
// One of a child's lessons in the parent portal, and how the child watched it.
export type LessonHistoryItem = LessonCard & {
  createdAt: number;
  uploadId: string | null;
  practiceTestId: string | null;
  // When that practice test was finished.
  practicedAt: number | null;
  // Built on a question the child got right, taken one step further.
  fromRightAnswer: boolean;
  fromUnanswered: boolean;
  // How many times the child watched it to the end, and the latest of those watches.
  watched: number;
  lastWatchedAt: number | null;
  fromStart: boolean;
  minutesWatched: number;
  turns: number;
  firstTry: number;
  hints: number;
  // The new problem at the end that the child did without the picture. null for a lesson without one.
  alone?: { firstTry: boolean } | null;
};
// How many new lessons the family has left today. `tomorrow`: one of this child's is kept for the next day.
export type LessonsToday = { limit: number; made: number; left: number; tomorrow: boolean };
// The page a grown-up sent in, on the child's home, while there is something in it to do or on its way.
export type AddedPage = {
  uploadId: string;
  state: "lesson" | "game" | "making" | "tomorrow";
  lesson: { id: string; title: string } | null;
};
// What was made from one upload, on the parent's Work page.
export type MadeFromUpload = {
  name: string;
  lesson: { state: "ready" | "making" | "tomorrow" | "none"; id: string | null; title: string | null; watched: boolean };
  game: { state: "ready" | "making" | "none"; title: string | null; played: boolean };
};
// One of a child's lessons, for a parent to watch.
export type ParentLessonView = LessonCard & {
  uploadId: string | null;
  practiceTestId: string | null;
  frameVersion: string;
};
// One step of a lesson shown another way, after the child asked for it. "none": it could not be made, and the lesson goes on.
export type AnotherWay = {
  id: string | null;
  state: "making" | "ready" | "none";
  messageToken: string | null;
  frameVersion: string;
};
// What the lesson page says about the step the child is on when they tap "Show me another way".
export type AnotherAsk = { part: number; ask: string; piece: string; seen: number };

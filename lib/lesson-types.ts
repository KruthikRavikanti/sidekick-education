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
  // Set while the page is still being read, so the card knows to look again.
  reason: "analysis_pending" | "analysis_failed" | null;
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
};
// One of a child's lessons, for a parent to watch.
export type ParentLessonView = LessonCard & {
  uploadId: string | null;
  practiceTestId: string | null;
  frameVersion: string;
};

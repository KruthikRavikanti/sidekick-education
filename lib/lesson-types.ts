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
export type LessonView = LessonCard & {
  uploadId: string;
  messageToken: string;
  frameVersion: string;
};

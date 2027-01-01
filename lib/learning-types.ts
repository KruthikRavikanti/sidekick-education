// check_again: one lone miss. new_to_them: the child said "I haven't learned this yet".
export type LearningStatus = "unassessed" | "on_track" | "needs_support" | "check_again" | "new_to_them";
export interface SkillPractice {
  testId: string;
  at: number;
  right: number;
  asked: number;
  // How many of them the child said they haven't learned yet.
  notLearned?: number;
}
export interface LearningSkill {
  id: string;
  name: string;
  subject: "math" | "ela";
  commonCoreCode: string;
  status: LearningStatus;
  subskillId?: string;
  // The part of the grade this skill sits in, in a parent's words ("Fractions").
  area?: string;
  // Where the status comes from: uploaded work, games done well without hints, or both.
  basis?: "work" | "play" | "mixed" | null;
  // Earlier work showed a gap and newer work or play has closed it.
  closedGap?: boolean;
  strongPlays?: number;
  // Since the work that marked a gap: different days that showed the skill, and how many a gap needs to close.
  shownDays?: number;
  shownDaysNeeded?: number;
  // Every answer that counted on this skill so far, in uploaded work and practice sets.
  missed?: number;
  gotRight?: number;
  // When it was last shown right, in work, practice or a game done well.
  lastShownAt?: number | null;
  parentExplanation?: string;
  observedPattern?: string;
  homeTip?: string;
  evidence?: unknown[];
  // The earlier skill the child works on before this one, because this one builds on it.
  workingOnFirst?: { id: string; name: string } | null;
  // When a game marked this skill: the later skill it was a check for.
  checkedFor?: { id: string; name: string } | null;
  // Finished practice tests that asked about this skill, newest first, and the one the newest miss came from.
  practiceTests?: SkillPractice[];
  practiceNoticed?: SkillPractice | null;
  // Lessons made for the child on this skill, newest first.
  lessons?: { id: string; title: string; watchedAt: number | null }[];
}
// How far along a right path a child's work goes, and the mark on one written step.
export type WorkReached = "finished" | "most" | "some" | "start" | "none";
export type StepMark = "ok" | "off" | "unclear";
export interface UploadRecord {
  id: string;
  state: string;
  stage: string;
  pageCount?: number;
  pages?: number;
  problemCount?: number;
  // Reading or checking is still going on, or Sidekick is about to try again by itself.
  working?: boolean;
  // Why it stopped and what to do. canRetry: reading the same file again could help.
  error?: { code: string; message: string; canRetry?: boolean } | null;
  extraction?: import("./extraction").Extraction | null;
  // Whether each answer was right, in page order: null while the check is still running.
  answers?: ("correct" | "incorrect" | "ungraded" | null)[];
  // For a parent: one sentence when several misses on the page come from the same mistake.
  sharedMistake?: string | null;
  // How many of the upload's pages (pageCount) have been read so far.
  pagesRead?: number;
  // How far each answer's work got and which written steps hold up, in page order. null when there is nothing to show.
  work?: ({ reached: WorkReached; steps: StepMark[] } | null)[];
  problems?: {
    id: string;
    page?: number;
    grading?: {
      correctness: string;
      // deterministic: exact math decided. model: decided by working the problem out and reading the child's work.
      source?: string;
      explanation?: string;
      // The reading of the child's work that came with the verdict. A parent sees all of it; a child only the marks.
      work?: {
        own_answer: string | null;
        step_marks: StepMark[];
        reached: WorkReached;
        slip: string | null;
      } | null;
    };
    teacherConflict?: boolean;
    mapping?: unknown;
    signature?: unknown;
  }[];
  createdAt?: number;
  updatedAt?: number;
  // The page's printed title, in the list, once it has been read.
  title?: string | null;
}

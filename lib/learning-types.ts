export type LearningStatus = "unassessed" | "on_track" | "needs_support";
export interface LearningSkill {
  id: string;
  name: string;
  subject: "math" | "ela";
  commonCoreCode: string;
  status: LearningStatus;
  subskillId?: string;
  // The part of the grade this skill sits in, in a parent's words ("Fractions").
  area?: string;
  // Where the status comes from: uploaded work, or games done well without hints.
  basis?: "work" | "play" | null;
  // Earlier work showed a gap and newer work or play has closed it.
  closedGap?: boolean;
  strongPlays?: number;
  parentExplanation?: string;
  observedPattern?: string;
  homeTip?: string;
  evidence?: unknown[];
}
export interface UploadRecord {
  id: string;
  state: string;
  stage: string;
  pageCount?: number;
  pages?: number;
  problemCount?: number;
  error?: string | { code: string; message: string } | null;
  extraction?: import("./extraction").Extraction | null;
  problems?: {
    id: string;
    page?: number;
    grading?: { correctness: string; explanation?: string };
    teacherConflict?: boolean;
    mapping?: unknown;
    signature?: unknown;
  }[];
  createdAt?: number;
}

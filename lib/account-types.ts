export type Grade = "K" | "1" | "2" | "3" | "4" | "5";
export type AvatarKey = "fox" | "owl" | "bear" | "bunny" | "cat" | "panda";
export interface PickerProfile {
  id: string;
  firstName: string;
  avatarKey: AvatarKey;
}
export interface KidProfile extends PickerProfile {
  grade: Grade;
}
export interface SessionView {
  mode: "picker" | "kid" | "parent";
  activeKidProfileId: string | null;
  activeKid: KidProfile | null;
  parentExpiresAt: number | null;
  version: number;
}
export interface PinGate {
  pinSetupRequired: boolean;
  lockedUntil: number | null;
}
export interface Skill {
  id: string;
  name: string;
  subject: "math" | "ela";
  commonCoreCode: string;
  status: "unassessed" | "on_track" | "needs_support";
  subskillId?: string;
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
export interface ConversationSummary {
  id: string;
  title: string;
  startedAt: number;
  preview: string;
}
export interface DashboardData {
  profile: KidProfile;
  sample: boolean;
  skills: Skill[];
  analytics: {
    problemsAttempted: number;
    problemsCorrect: number;
    problemsUngraded?: number;
  };
  conversations: ConversationSummary[];
}
export interface Conversation {
  id: string;
  title: string;
  startedAt: number;
  sample: true;
  messages: { role: "student" | "sidekick"; text: string; timestamp: number }[];
}

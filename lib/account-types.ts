// A child's school grade, kindergarten through grade 12.
export const GRADES = ["K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"] as const;
export type Grade = (typeof GRADES)[number];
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
  verificationRequired: boolean;
}
export interface PinGate {
  pinSetupRequired: boolean;
  lockedUntil: number | null;
  // How many seconds that still is, by the server's clock.
  lockedSeconds: number | null;
  hasPassword: boolean;
  googleConnected: boolean;
  googleReauthRequired: boolean;
}
export interface ParentSettingsView {
  email: string;
  hasPassword: boolean;
  googleConnected: boolean;
  googleAvailable: boolean;
  emailVerified: boolean;
}
export interface DashboardData {
  profile: KidProfile;
  skills: import("./learning-types").LearningSkill[];
  analytics: {
    problemsAttempted: number;
    problemsCorrect: number;
    problemsUngraded?: number;
  };
}

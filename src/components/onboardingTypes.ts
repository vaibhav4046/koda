import type { AvatarId } from "@/lib/avatars";

/** Client-side shapes for /api/settings (mirrors src/lib/settings.ts and src/lib/interests.ts). */

export interface Automation {
  mode: "auto" | "manual";
  hour: number;
  minute: number;
  decidedAt: string;
}

export interface Settings {
  automation?: Automation;
  topics?: string[];
  folder?: { name: string; files: number; scannedAt: string };
  avatar?: AvatarId;
  browserVoiceOnly?: boolean;
  setupPending?: boolean;
}

export interface SettingsResponse {
  settings: Settings;
  suggestedTopics: string[];
}

export interface FolderScan {
  folder: string;
  files: number;
  topics: string[];
}

export const pad2 = (n: number): string => String(n).padStart(2, "0");
export const formatTime = (hour: number, minute: number): string => `${pad2(hour)}:${pad2(minute)}`;

/** Window event that opens the first-run setup overlay from anywhere (Home's Privacy panel). */
export const OPEN_SETUP_EVENT = "koda:open-setup";

/** Toast after the setup is saved. */
export function automationSavedMessage(a: Automation | undefined): string {
  return a?.mode === "auto" ? `Library will update every day at ${formatTime(a.hour, a.minute)}` : "Manual mode: KODA runs only when you press Run";
}

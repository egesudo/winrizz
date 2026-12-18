// Web app (PWA). Same API as db.ts, backed by localStorage on the user's browser (nothing leaves the device).
// The native apps (iOS/Android) use db.ts with expo-sqlite. History arrives in Phase 4.
import { ProfilePrefs } from "@winrizz/shared";
import type { HistoryItem, Settings } from "./db";

export type { HistoryItem, Settings } from "./db";

const DEFAULTS: Settings = { ageConfirmed: false, consentAccepted: false, historyEnabled: true, isPro: false, profile: {} };
const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (some private modes): the app keeps working for this visit.
  }
};

export async function getSettings(): Promise<Settings> {
  const stored = read<Partial<Settings>>("wr.settings", {});
  const profile = ProfilePrefs.safeParse(stored.profile);
  return { ...DEFAULTS, ...stored, profile: profile.success ? profile.data : {} };
}

export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> {
  write("wr.settings", { ...read<Partial<Settings>>("wr.settings", {}), [key]: value });
}

export async function saveHistory(_item: Omit<HistoryItem, "id" | "createdAt">): Promise<number | null> {
  return null;
}
export async function listHistory(): Promise<HistoryItem[]> {
  return [];
}
export async function deleteHistory(_id: number): Promise<void> {}
export async function clearHistory(): Promise<void> {}

export const FREE_DAILY_LIMIT = 5; // P3-17
export function localDay(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
export async function getUsageToday(): Promise<{ used: number; limit: number | null }> {
  const usage = read<Record<string, number>>("wr.usage", {});
  const { isPro } = await getSettings();
  return { used: usage[localDay()] ?? 0, limit: isPro ? null : FREE_DAILY_LIMIT };
}
export async function recordUsage(): Promise<void> {
  const usage = read<Record<string, number>>("wr.usage", {});
  write("wr.usage", { [localDay()]: (usage[localDay()] ?? 0) + 1 });
}

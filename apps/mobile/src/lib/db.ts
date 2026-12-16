// On-device storage (no accounts, no cloud sync). History, profile, settings and the daily usage counter.
import * as SQLite from "expo-sqlite";
import { Analysis, ProfilePrefs, type AnalyzeRequest } from "@winrizz/shared";

const MIGRATIONS: string[] = [
  `CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
   CREATE TABLE history (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     created_at INTEGER NOT NULL,
     mode TEXT NOT NULL,
     conversation TEXT NOT NULL,
     context TEXT,
     analysis TEXT NOT NULL
   );
   CREATE TABLE usage (day TEXT PRIMARY KEY NOT NULL, count INTEGER NOT NULL);`,
];

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb(): Promise<SQLite.SQLiteDatabase> {
  dbPromise ??= (async () => {
    const db = await SQLite.openDatabaseAsync("winrizz.db");
    await db.execAsync("PRAGMA journal_mode = WAL;");
    const row = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version");
    for (let v = row?.user_version ?? 0; v < MIGRATIONS.length; v++) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(MIGRATIONS[v]);
        await db.execAsync(`PRAGMA user_version = ${v + 1}`);
      });
    }
    return db;
  })();
  return dbPromise;
}

// ---------- Settings ----------
export type Settings = {
  ageConfirmed: boolean; // D7c: one-tap 18+ confirmation
  consentAccepted: boolean; // D7b: processing/transfer consent
  historyEnabled: boolean;
  isPro: boolean; // set from store purchases later
  profile: ProfilePrefs;
};

const DEFAULTS: Settings = { ageConfirmed: false, consentAccepted: false, historyEnabled: true, isPro: false, profile: {} };

export async function getSettings(): Promise<Settings> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ key: string; value: string }>("SELECT key, value FROM settings");
  const stored = Object.fromEntries(rows.map((r) => [r.key, JSON.parse(r.value)]));
  const profile = ProfilePrefs.safeParse(stored.profile);
  return { ...DEFAULTS, ...stored, profile: profile.success ? profile.data : {} };
}

export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> {
  const db = await getDb();
  await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", key, JSON.stringify(value));
}

// ---------- History (user-controlled) ----------
export type HistoryItem = {
  id: number;
  createdAt: number;
  mode: AnalyzeRequest["mode"];
  conversation: string;
  context: string | null;
  analysis: Analysis;
};

/** Saves only when history is enabled. Turning history off never deletes old records. */
export async function saveHistory(item: Omit<HistoryItem, "id" | "createdAt">): Promise<number | null> {
  if (!(await getSettings()).historyEnabled) return null;
  const db = await getDb();
  const res = await db.runAsync(
    "INSERT INTO history (created_at, mode, conversation, context, analysis) VALUES (?, ?, ?, ?, ?)",
    Date.now(), item.mode, item.conversation, item.context, JSON.stringify(item.analysis),
  );
  return res.lastInsertRowId;
}

export async function listHistory(): Promise<HistoryItem[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ id: number; created_at: number; mode: string; conversation: string; context: string | null; analysis: string }>(
    "SELECT * FROM history ORDER BY created_at DESC LIMIT 200",
  );
  return rows.flatMap((r) => {
    const analysis = Analysis.safeParse(JSON.parse(r.analysis));
    if (!analysis.success) return [];
    return [{ id: r.id, createdAt: r.created_at, mode: r.mode as HistoryItem["mode"], conversation: r.conversation, context: r.context, analysis: analysis.data }];
  });
}

export async function deleteHistory(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM history WHERE id = ?", id);
}

export async function clearHistory(): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM history");
}

// ---------- Daily usage (D3: counted on the phone, D6: free = daily limit) ----------
/** Placeholder until D6a sets the real number. Development builds (Expo Go) allow 50 so testing isn't blocked. */
export const FREE_DAILY_LIMIT = __DEV__ ? 50 : 3;

export function localDay(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export async function getUsageToday(): Promise<{ used: number; limit: number | null }> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ count: number }>("SELECT count FROM usage WHERE day = ?", localDay());
  const { isPro } = await getSettings();
  return { used: row?.count ?? 0, limit: isPro ? null : FREE_DAILY_LIMIT };
}

export async function recordUsage(): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    "INSERT INTO usage (day, count) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET count = count + 1",
    localDay(),
  );
}

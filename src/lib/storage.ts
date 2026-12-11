import { BreathingTechnique } from "./techniques";
import { sanitizeObjectStrings, secureJsonReviver } from "@/lib/utils";

export interface SessionRecord {
  id: string;
  techniqueId: string;
  techniqueName: string;
  date: string; // ISO date string
  durationSeconds: number;
  completedCycles: number;
  moodBefore?: number;
  moodAfter?: number;
  calmScore?: number;
  journal?: string;
  breathAccuracy?: number;
  avgHeartRate?: number;
  heartCoherence?: number;
}

export interface AppSettings {
  voiceEnabled: boolean;
  voiceSpeed: number;
  voicePitch: number;
  voiceVolume: number;
  voiceNameEn: string | null;
  voiceNameBn: string | null;
  cuePhaseNames: boolean;
  cueCountdown: boolean;
  cueSessionStart: boolean;
  cueSessionEnd: boolean;
  cueCycleMilestone: boolean;
  cueEncouragement: boolean;
  vibrationEnabled: boolean;
  defaultDurationMinutes: number;
  soundEnabled: boolean;
  theme: string;
  visualizationType: "circle" | "wave" | "bars" | "mandala";
  soundscapeType: "off" | "rain" | "ocean" | "wind";
  soundscapeVolume: number;
  themeMode: "manual" | "manual-light" | "auto" | "auto-warm";
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  breathDetectionEnabled: boolean;
  heartRateEnabled: boolean;
  dailyGoalMinutes: number;
}

const KEYS = {
  sessions: "breathe_sessions",
  settings: "breathe_settings",
  customTechniques: "breathe_custom_techniques",
  favorites: "breathe_favorites",
};

const DEFAULT_SETTINGS: AppSettings = {
  voiceEnabled: true,
  voiceSpeed: 0.9,
  voicePitch: 0.95,
  voiceVolume: 0.8,
  voiceNameEn: null,
  voiceNameBn: null,
  cuePhaseNames: true,
  cueCountdown: false,
  cueSessionStart: true,
  cueSessionEnd: true,
  cueCycleMilestone: false,
  cueEncouragement: false,
  vibrationEnabled: true,
  defaultDurationMinutes: 5,
  soundEnabled: true,
  theme: "ocean",
  visualizationType: "circle",
  soundscapeType: "off",
  soundscapeVolume: 0.5,
  themeMode: "manual",
  highContrast: false,
  largeText: false,
  reducedMotion: false,
  breathDetectionEnabled: false,
  heartRateEnabled: false,
  dailyGoalMinutes: 5,
};

// Memory: Prevent redundant JSON.parse for large arrays like sessions
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const jsonCache = new Map<string, { raw: string | null; parsed: any }>();

export function getJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);

    // Return from cache if raw string hasn't changed
    const cached = jsonCache.get(key);
    if (cached && cached.raw === raw) {
      return cached.parsed !== undefined ? cached.parsed : fallback;
    }

    const parsed = raw ? JSON.parse(raw, secureJsonReviver) : fallback;
    jsonCache.set(key, { raw, parsed });
    return parsed;
  } catch {
    return fallback;
  }
}

export function setJSON(key: string, value: unknown) {
  const raw = JSON.stringify(value);
  localStorage.setItem(key, raw);
  jsonCache.set(key, { raw, parsed: value });
}

// Sessions
export function getSessions(): SessionRecord[] {
  return getJSON<SessionRecord[]>(KEYS.sessions, []);
}

export function addSession(session: SessionRecord) {
  const sessions = getSessions();
  sessions.push(session);
  setJSON(KEYS.sessions, sessions);
}

export function getTodaySessions(): SessionRecord[] {
  const today = new Date().toISOString().substring(0, 10);
  return getSessions().filter((s) => s.date.startsWith(today));
}

export function getTodayMinutes(): number {
  return Math.round(getTodaySessions().reduce((sum, s) => sum + s.durationSeconds, 0) / 60);
}

export function getCurrentStreak(): number {
  const sessions = getSessions();
  if (sessions.length === 0) return 0;

  // Optimization: Avoid chained map and substring by iterating once
  const dateSet = new Set<string>();
  for (let i = 0; i < sessions.length; i++) {
    dateSet.add(sessions[i].date.substring(0, 10));
  }
  const dates = Array.from(dateSet).sort().reverse();
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  
  let streak = 0;
  // Allow starting from today or yesterday (user hasn't done today's session yet)

  // Set time to noon to avoid DST boundary issues when subtracting 24h intervals
  today.setHours(12, 0, 0, 0);
  let expectedTime = today.getTime();

  if (dates[0] === todayStr) {
    // Start expected from today
  } else {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
    if (dates[0] === yesterdayStr) {
      expectedTime -= 86400000; // Subtract 1 day
    } else {
      return 0;
    }
  }

  // Optimization: Reduce string allocations by mutating expected time directly and comparing formatted string
  let currentExpectedStr = "";
  for (let i = 0; i < dates.length; i++) {
    const d = new Date(expectedTime);
    currentExpectedStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (dates[i] === currentExpectedStr) {
      streak++;
      expectedTime -= 86400000;
    } else {
      break;
    }
  }
  return streak;
}

export function getLongestStreak(): number {
  const sessions = getSessions();
  if (sessions.length === 0) return 0;

  // Optimization: Avoid chained map and substring
  const dateSet = new Set<string>();
  for (let i = 0; i < sessions.length; i++) {
    dateSet.add(sessions[i].date.substring(0, 10));
  }
  const dates = Array.from(dateSet).sort();
  let longest = 1;
  let current = 1;

  if (dates.length > 0) {
    // Optimization: Avoid `new Date()` allocation loop by caching `Date.parse()` timestamp
    let prevTime = Date.parse(dates[0]);
    for (let i = 1; i < dates.length; i++) {
      const currTime = Date.parse(dates[i]);
      const diff = (currTime - prevTime) / 86400000;
      if (diff === 1) {
        current++;
        longest = Math.max(longest, current);
      } else if (diff > 1) {
        current = 1;
      }
      prevTime = currTime;
    }
  }
  return longest;
}

// Settings
export function getSettings(): AppSettings {
  return { ...DEFAULT_SETTINGS, ...getJSON<Partial<AppSettings>>(KEYS.settings, {}) };
}

export function updateSettings(partial: Partial<AppSettings>) {
  const current = getSettings();
  setJSON(KEYS.settings, { ...current, ...partial });
}

// Custom techniques
export function getCustomTechniques(): BreathingTechnique[] {
  return getJSON<BreathingTechnique[]>(KEYS.customTechniques, []);
}

export function saveCustomTechnique(technique: BreathingTechnique) {
  const techniques = getCustomTechniques();
  const idx = techniques.findIndex((t) => t.id === technique.id);
  if (idx >= 0) techniques[idx] = technique;
  else techniques.push(technique);
  setJSON(KEYS.customTechniques, techniques);
}

export function deleteCustomTechnique(id: string) {
  setJSON(KEYS.customTechniques, getCustomTechniques().filter((t) => t.id !== id));
}

// Favorites
export function getFavorites(): string[] {
  return getJSON<string[]>(KEYS.favorites, ["box-breathing", "4-7-8"]);
}

export function toggleFavorite(id: string) {
  const favs = getFavorites();
  const idx = favs.indexOf(id);
  if (idx >= 0) favs.splice(idx, 1);
  else favs.push(id);
  setJSON(KEYS.favorites, favs);
}

// Backup timestamp
const BACKUP_KEY = "breathe_last_backup";

export function getLastBackupDate(): string | null {
  return localStorage.getItem(BACKUP_KEY);
}

function setLastBackupDate() {
  localStorage.setItem(BACKUP_KEY, new Date().toISOString());
}

export function getDataSummary(): { sessions: number; journals: number; moodRecords: number; xpTotal: number } {
  const sessions = getSessions();
  const journals = sessions.filter(s => s.journal).length;
  const moodRaw = localStorage.getItem("breathe_mood_records");
  const moodRecords = moodRaw ? JSON.parse(moodRaw, secureJsonReviver).length : 0;
  const xpRaw = localStorage.getItem("breathe_xp");
  const xpTotal = xpRaw ? JSON.parse(xpRaw, secureJsonReviver).totalXP || 0 : 0;
  return { sessions: sessions.length, journals, moodRecords, xpTotal };
}

// Export / Import
const BACKUP_EXTRA_KEYS = ["breathe_xp", "breathe_mood_records", "breathe_challenge_history", "breathe_progression", "breathe_badges_seen", "breathe_playlists", "breathe_program_enrollments", "breathe_reminders", "breathe_friend_challenges", "breathe_language", "breathe_onboarding_done", "breathe_last_session_config", "breathe_weekly_summary_seen"];

export function exportData(): string {
  setLastBackupDate();
  const data: Record<string, unknown> = {
    sessions: getSessions(),
    settings: getSettings(),
    customTechniques: getCustomTechniques(),
    favorites: getFavorites(),
  };
  // Include additional localStorage keys for complete backup
  const extraKeys = BACKUP_EXTRA_KEYS;
  for (const key of extraKeys) {
    const raw = localStorage.getItem(key);
    if (raw) {
      try { data[key] = JSON.parse(raw, secureJsonReviver); } catch { data[key] = raw; }
    }
  }
  data._backupDate = new Date().toISOString();
  return JSON.stringify(data, null, 2);
}

// Delete a single session
export function deleteSession(id: string) {
  const sessions = getSessions().filter(s => s.id !== id);
  setJSON(KEYS.sessions, sessions);
}

// Last session config for Quick Resume
const LAST_SESSION_KEY = "breathe_last_session_config";

export interface LastSessionConfig {
  techniqueId: string;
  techniqueName: string;
  durationMinutes: number;
}

export function getLastSessionConfig(): LastSessionConfig | null {
  return getJSON<LastSessionConfig | null>(LAST_SESSION_KEY, null);
}

export function saveLastSessionConfig(config: LastSessionConfig) {
  setJSON(LAST_SESSION_KEY, config);
}

// Compact clipboard backup
export function exportDataCompact(): string {
  const data = exportData();
  // Use btoa for Base64 encoding
  try {
    return btoa(unescape(encodeURIComponent(data)));
  } catch {
    return data;
  }
}

export function importDataFromCompact(base64: string) {
  try {
    const json = decodeURIComponent(escape(atob(base64)));
    importData(json);
  } catch {
    // Try as raw JSON fallback
    importData(base64);
  }
}

// Import validation result
export interface ImportValidationResult {
  success: boolean;
  errors: string[];
  warnings: string[];
  stats?: {
    sessions: number;
    duplicates: number;
    newSessions: number;
  };
}

export function validateImportData(json: string): ImportValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (json.length > 5 * 1024 * 1024) {
    return { success: false, errors: ["import.error.invalidJson"], warnings };
  }

  try {
    const data = JSON.parse(json, secureJsonReviver);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { success: false, errors: ["import.error.invalidJson"], warnings };
    }
    const knownFields = ["sessions", "settings", "customTechniques", "favorites", ...BACKUP_EXTRA_KEYS];
    if (!knownFields.some((k) => data[k] !== undefined)) {
      return { success: false, errors: ["import.error.invalidJson"], warnings };
    }
    for (const key of BACKUP_EXTRA_KEYS) {
      const v = data[key];
      if (v !== undefined && v !== null && typeof v !== "object" && typeof v !== "string") {
        errors.push("import.error.invalidJson");
      }
      if (typeof v === "string" && v.length > 100000) errors.push("import.error.invalidJson");
    }

    // Validate sessions
    if (data.sessions !== undefined) {
      if (!Array.isArray(data.sessions)) {
        errors.push("import.error.sessionsNotArray");
      } else {
        if (data.sessions.length > 10000) errors.push("import.error.tooManyErrors");
        for (let i = 0; i < data.sessions.length; i++) {
          const s = data.sessions[i];
          if (!s || typeof s !== "object") { errors.push("import.error.invalidJson"); continue; }
          if (typeof s.id !== "string" || s.id.length > 100) errors.push(`import.error.sessionMissingId`);
          if (typeof s.techniqueId !== "string" || s.techniqueId.length > 100) errors.push(`import.error.sessionMissingTechnique`);
          if (typeof s.date !== "string" || Number.isNaN(Date.parse(s.date))) errors.push(`import.error.sessionMissingDate`);
          if (typeof s.durationSeconds !== "number" || !Number.isFinite(s.durationSeconds) || s.durationSeconds < 0 || s.durationSeconds > 86400) errors.push(`import.error.sessionMissingDuration`);
          if (s.completedCycles !== undefined && (typeof s.completedCycles !== "number" || !Number.isFinite(s.completedCycles) || s.completedCycles < 0 || s.completedCycles > 10000)) errors.push("import.error.invalidJson");
          for (const k of ["moodBefore", "moodAfter"] as const) {
            if (s[k] !== undefined && (typeof s[k] !== "number" || s[k] < 1 || s[k] > 5)) errors.push("import.error.invalidJson");
          }
          if (s.calmScore !== undefined && (typeof s.calmScore !== "number" || !Number.isFinite(s.calmScore) || s.calmScore < 0 || s.calmScore > 100)) errors.push("import.error.invalidJson");
          for (const k of ["techniqueName", "journal"] as const) {
            if (s[k] !== undefined && (typeof s[k] !== "string" || s[k].length > 5000)) errors.push("import.error.invalidJson");
          }
          if (errors.length > 3) {
            errors.push("import.error.tooManyErrors");
            break;
          }
        }
      }
    }

    // Validate settings
    if (data.settings !== undefined && typeof data.settings !== "object") {
      errors.push("import.error.invalidSettings");
    }

    // Validate custom techniques
    if (data.customTechniques !== undefined && !Array.isArray(data.customTechniques)) {
      errors.push("import.error.invalidCustomTechniques");
    }

    // Validate favorites
    if (data.favorites !== undefined && !Array.isArray(data.favorites)) {
      errors.push("import.error.invalidFavorites");
    }

    if (errors.length > 0) {
      return { success: false, errors, warnings };
    }

    return { success: true, errors: [], warnings };
  } catch (e) {
    return { success: false, errors: ["import.error.invalidJson"], warnings: [] };
  }
}


function snapshotBeforeImport() {
  try { localStorage.setItem("breathe_pre_import_backup", exportData()); } catch { /* ignore */ }
}

export function importDataSmart(json: string, skipDuplicates: boolean = true): ImportValidationResult {
  const validation = validateImportData(json);
  if (!validation.success) return validation;
  snapshotBeforeImport();

  const data = sanitizeObjectStrings(JSON.parse(json, secureJsonReviver));
  const existingSessions = getSessions();
  const existingIds = new Set(existingSessions.map(s => s.id));

  let duplicateCount = 0;
  let newCount = 0;

  if (data.sessions && Array.isArray(data.sessions)) {
    if (skipDuplicates) {
      const sessionsToAdd: SessionRecord[] = [];
      for (const s of data.sessions) {
        if (existingIds.has(s.id)) {
          duplicateCount++;
        } else {
          newCount++;
          sessionsToAdd.push(s);
        }
      }
      if (newCount > 0) {
        setJSON(KEYS.sessions, [...existingSessions, ...sessionsToAdd]);
      }
    } else {
      // Overwrite mode: Use Map to avoid O(N^2) findIndex/splice
      const sessionsMap = new Map<string, SessionRecord>();
      for (const s of existingSessions) {
        sessionsMap.set(s.id, s);
      }
      for (const s of data.sessions) {
        if (sessionsMap.has(s.id)) {
          duplicateCount++;
          // Deleting and re-setting moves the item to the end of insertion order,
          // matching the original splice + push behavior.
          sessionsMap.delete(s.id);
        } else {
          newCount++;
        }
        sessionsMap.set(s.id, s);
      }
      setJSON(KEYS.sessions, Array.from(sessionsMap.values()));
    }
  }

  // Import other data normally
  if (data.settings && typeof data.settings === "object") {
    setJSON(KEYS.settings, data.settings);
  }
  if (data.customTechniques && Array.isArray(data.customTechniques)) {
    setJSON(KEYS.customTechniques, data.customTechniques);
  }
  if (data.favorites && Array.isArray(data.favorites)) {
    setJSON(KEYS.favorites, data.favorites);
  }

  // Restore additional keys
  const extraKeys = BACKUP_EXTRA_KEYS;
  for (const key of extraKeys) {
    if (data[key] != null && (typeof data[key] === "object" || typeof data[key] === "string")) {
      localStorage.setItem(key, typeof data[key] === "string" ? data[key] : JSON.stringify(data[key]));
    }
  }

  return {
    success: true,
    errors: [],
    warnings: duplicateCount > 0 ? ["import.warning.duplicatesSkipped"] : [],
    stats: {
      sessions: data.sessions?.length || 0,
      duplicates: duplicateCount,
      newSessions: newCount,
    },
  };
}

export function importData(json: string) {
  const validation = validateImportData(json);
  if (!validation.success) throw new Error("Invalid import data");
  snapshotBeforeImport();
  const data = sanitizeObjectStrings(JSON.parse(json, secureJsonReviver));
  // Validate sessions array
  if (data.sessions) {
    if (!Array.isArray(data.sessions)) throw new Error("Invalid sessions data");
    for (const s of data.sessions) {
      if (typeof s.id !== "string" || typeof s.techniqueId !== "string" || typeof s.date !== "string" || typeof s.durationSeconds !== "number") {
        throw new Error("Invalid session record found");
      }
    }
    setJSON(KEYS.sessions, data.sessions);
  }
  if (data.settings && typeof data.settings === "object") {
    setJSON(KEYS.settings, data.settings);
  }
  if (data.customTechniques) {
    if (!Array.isArray(data.customTechniques)) throw new Error("Invalid custom techniques data");
    setJSON(KEYS.customTechniques, data.customTechniques);
  }
  if (data.favorites) {
    if (!Array.isArray(data.favorites)) throw new Error("Invalid favorites data");
    setJSON(KEYS.favorites, data.favorites);
  }
  // Restore additional keys
  const extraKeys = BACKUP_EXTRA_KEYS;
  for (const key of extraKeys) {
    if (data[key] != null && (typeof data[key] === "object" || typeof data[key] === "string")) {
      localStorage.setItem(key, typeof data[key] === "string" ? data[key] : JSON.stringify(data[key]));
    }
  }
}

import { secureJsonReviver } from "@/lib/utils";
export interface Reminder {
  id: string;
  time: string; // HH:MM
  days: number[]; // 0=Sun..6=Sat
  enabled: boolean;
  message: string;
}

const STORAGE_KEY = "breathe_reminders";

export function getReminders(): Reminder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw, secureJsonReviver) : [];
  } catch { return []; }
}

export function saveReminders(reminders: Reminder[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
}

export function addReminder(reminder: Reminder) {
  const all = getReminders();
  all.push(reminder);
  saveReminders(all);
  void syncNativeReminders();
}

export function updateReminder(id: string, partial: Partial<Reminder>) {
  const all = getReminders();
  const idx = all.findIndex(r => r.id === id);
  if (idx >= 0) all[idx] = { ...all[idx], ...partial };
  saveReminders(all);
  void syncNativeReminders();
}

export function deleteReminder(id: string) {
  saveReminders(getReminders().filter(r => r.id !== id));
  void syncNativeReminders();
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (isNativeApp()) {
    try {
      const { LocalNotifications } = await import("@capacitor/local-notifications");
      const result = await LocalNotifications.requestPermissions();
      const granted = result.display === "granted";
      if (granted) void syncNativeReminders();
      return granted;
    } catch { return false; }
  }
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

export function getNotificationPermission(): NotificationPermission | "unsupported" {
  if (isNativeApp()) return "default";
  if (!("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export function sendNotification(title: string, body: string) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  new Notification(title, {
    body,
    icon: "/logo.png",
    badge: "/logo.png",
  });
}

let reminderInterval: ReturnType<typeof setInterval> | null = null;
const firedToday = new Set<string>();

export function startReminderChecker() {
  void syncNativeReminders();
  if (reminderInterval) return;

  // Reset fired set at midnight
  const resetAtMidnight = () => {
    const now = new Date();
    const msToMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
    setTimeout(() => {
      firedToday.clear();
      resetAtMidnight();
    }, msToMidnight);
  };
  resetAtMidnight();

  reminderInterval = setInterval(() => {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const currentDay = now.getDay();

    const reminders = getReminders();
    reminders.forEach(r => {
      if (!r.enabled) return;
      if (!r.days.includes(currentDay)) return;
      if (r.time !== currentTime) return;
      const key = `${r.id}-${now.toDateString()}`;
      if (firedToday.has(key)) return;
      firedToday.add(key);
      sendNotification("Muhurto Breath 🌬️", r.message);
    });
  }, 15000); // check every 15s to avoid missing minutes in throttled tabs
}

export function stopReminderChecker() {
  if (reminderInterval) {
    clearInterval(reminderInterval);
    reminderInterval = null;
  }
}

// --- Native (Android) reminders via Capacitor Local Notifications ---
// On the web the interval checker above is used; inside the APK these
// scheduled notifications fire even when the app is closed.
function isNativeApp(): boolean {
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return !!cap?.isNativePlatform?.();
}

function nativeId(reminderId: string, day: number): number {
  let hash = 0;
  const s = `${reminderId}-${day}`;
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  return (hash % 2000000000) + 1;
}

export async function syncNativeReminders(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
    }
    const toSchedule = getReminders()
      .filter(r => r.enabled)
      .flatMap(r => {
        const [hour, minute] = r.time.split(":").map(Number);
        if (!Number.isFinite(hour) || !Number.isFinite(minute)) return [];
        return r.days.map(day => ({
          id: nativeId(r.id, day),
          title: "মুহূর্ত ব্রেথ 🌬️",
          body: r.message,
          schedule: { on: { weekday: day + 1, hour, minute }, allowWhileIdle: true },
        }));
      });
    if (toSchedule.length > 0) {
      await LocalNotifications.schedule({ notifications: toSchedule });
    }
  } catch {
    // Native plugin unavailable — web checker remains the fallback.
  }
}

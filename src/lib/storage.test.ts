import { describe, it, expect } from "vitest";
import { validateImportData } from "./storage";

const validSession = {
  id: "s1",
  techniqueId: "box-breathing",
  techniqueName: "Box Breathing",
  date: "2026-12-01T08:00:00.000Z",
  durationSeconds: 300,
  completedCycles: 10,
  moodBefore: 3,
  moodAfter: 5,
  calmScore: 80,
};

describe("validateImportData", () => {
  it("accepts a well-formed backup", () => {
    const result = validateImportData(JSON.stringify({ sessions: [validSession] }));
    expect(result.success).toBe(true);
  });

  it("rejects non-numeric mood values (CSV injection vector)", () => {
    const bad = { ...validSession, moodBefore: "=cmd|' /C calc'!A0" };
    const result = validateImportData(JSON.stringify({ sessions: [bad] }));
    expect(result.success).toBe(false);
  });

  it("rejects impossible durations and dates", () => {
    const badDuration = { ...validSession, durationSeconds: -50 };
    expect(validateImportData(JSON.stringify({ sessions: [badDuration] })).success).toBe(false);
    const badDate = { ...validSession, date: "not-a-date" };
    expect(validateImportData(JSON.stringify({ sessions: [badDate] })).success).toBe(false);
  });

  it("rejects oversized backups", () => {
    const huge = JSON.stringify({ sessions: [], pad: "x".repeat(6 * 1024 * 1024) });
    expect(validateImportData(huge).success).toBe(false);
  });
});

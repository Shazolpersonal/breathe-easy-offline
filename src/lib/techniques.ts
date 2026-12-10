export interface PyramidConfig {
  startMultiplier: number;  // e.g. 1.0
  peakMultiplier: number;   // e.g. 1.5
  steps: number;            // e.g. 5 (rounds up then down)
}

export interface BreathingTechnique {
  id: string;
  name: string;
  description: string;
  benefits: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
  phases: BreathingPhase[];
  rounds?: number;
  isCustom?: boolean;
  pyramid?: PyramidConfig;
  totalDuration?: number;
}

export interface BreathingPhase {
  type: "inhale" | "hold" | "exhale" | "hold-after-exhale";
  duration: number; // seconds
  label: string;
}

export const PRESET_TECHNIQUES: BreathingTechnique[] = [
  {
    id: "box-breathing",
    name: "Box Breathing",
    description: "Equal timing for all four phases. Some people find the steady rhythm helps them pause and refocus.",
    benefits: ["Steady rhythm", "May help you refocus", "Simple to follow"],
    difficulty: "beginner",
    phases: [
      { type: "inhale", duration: 4, label: "Breathe In" },
      { type: "hold", duration: 4, label: "Hold" },
      { type: "exhale", duration: 4, label: "Breathe Out" },
      { type: "hold-after-exhale", duration: 4, label: "Hold" },
    ],
    totalDuration: 16,
  },
  {
    id: "4-7-8",
    name: "4-7-8 Relaxation",
    description: "A pattern popularised by Dr. Andrew Weil, with a long hold and a longer exhale. Some people use it as part of a bedtime wind-down.",
    benefits: ["Long exhale", "Bedtime wind-down", "Slow, quiet rhythm"],
    difficulty: "beginner",
    phases: [
      { type: "inhale", duration: 4, label: "Breathe In" },
      { type: "hold", duration: 7, label: "Hold" },
      { type: "exhale", duration: 8, label: "Breathe Out" },
    ],
    totalDuration: 19,
  },
  {
    id: "calm-breath",
    name: "Calm Breath",
    description: "Simple 4-6 breathing pattern with a longer exhale than inhale.",
    benefits: ["Easy to learn", "Longer exhale", "Short pause"],
    difficulty: "beginner",
    phases: [
      { type: "inhale", duration: 4, label: "Breathe In" },
      { type: "exhale", duration: 6, label: "Breathe Out" },
    ],
    totalDuration: 10,
  },
  {
    id: "equal-breathing",
    name: "Equal Breathing",
    description: "Sama Vritti — inhale and exhale for the same length of time.",
    benefits: ["Even rhythm", "Easy to count", "Quiet focus"],
    difficulty: "beginner",
    phases: [
      { type: "inhale", duration: 5, label: "Breathe In" },
      { type: "exhale", duration: 5, label: "Breathe Out" },
    ],
    totalDuration: 10,
  },
  {
    id: "wim-hof",
    name: "Wim Hof Method",
    description: "Advanced fast-breathing pattern (this app uses a simplified 2-2 rhythm; it is not the full Wim Hof Method and has no long retention phase). Fast breathing can cause dizziness or fainting — sit or lie down, never practise in water or while driving, and stop at once if you feel unwell.",
    benefits: ["Advanced only", "Fast rhythm", "Stop if dizzy"],
    difficulty: "advanced",
    rounds: 3,
    phases: [
      { type: "inhale", duration: 2, label: "Power Inhale" },
      { type: "exhale", duration: 2, label: "Let Go" },
    ],
    totalDuration: 4,
  },
  {
    id: "physiological-sigh",
    name: "Physiological Sigh",
    description: "Two short inhales followed by a long exhale. Some people find it a helpful brief pause.",
    benefits: ["Brief pause", "Long exhale", "Easy to try"],
    difficulty: "beginner",
    phases: [
      { type: "inhale", duration: 2, label: "Inhale 1" },
      { type: "inhale", duration: 1, label: "Inhale 2" },
      { type: "exhale", duration: 6, label: "Long Exhale" },
    ],
    totalDuration: 9,
  },
  {
    id: "resonant-breathing",
    name: "Resonant Breathing",
    description: "About 5.5 breaths per minute — a slow, even rhythm.",
    benefits: ["Slow rhythm", "Even timing", "Quiet practice"],
    difficulty: "intermediate",
    phases: [
      { type: "inhale", duration: 5.5, label: "Breathe In" },
      { type: "exhale", duration: 5.5, label: "Breathe Out" },
    ],
    totalDuration: 11,
  },
  {
    id: "alternate-nostril",
    name: "Alternate Nostril (Nadi Shodhana)",
    description: "Traditional yogic technique alternating nostrils. Follow the on-screen cues for each side.",
    benefits: ["Alternating sides", "Needs attention", "Slow rhythm"],
    difficulty: "intermediate",
    phases: [
      { type: "inhale", duration: 4, label: "Left Nostril In" },
      { type: "hold", duration: 4, label: "Hold" },
      { type: "exhale", duration: 4, label: "Right Nostril Out" },
      { type: "inhale", duration: 4, label: "Right Nostril In" },
      { type: "hold", duration: 4, label: "Hold" },
      { type: "exhale", duration: 4, label: "Left Nostril Out" },
    ],
    totalDuration: 24,
  },
  {
    id: "diaphragmatic",
    name: "Diaphragmatic Breathing",
    description: "Slow belly breathing: let the belly rise as you inhale and fall as you exhale.",
    benefits: ["Belly breathing", "Slow rhythm", "Easy to learn"],
    difficulty: "beginner",
    phases: [
      { type: "inhale", duration: 4, label: "Belly Rise" },
      { type: "exhale", duration: 6, label: "Belly Fall" },
    ],
    totalDuration: 10,
  },
  {
    id: "pursed-lip",
    name: "Pursed Lip Breathing",
    description: "Breathe in through the nose and out slowly through pursed lips. This is a general breathing exercise, not a treatment for COPD, asthma or any other condition.",
    benefits: ["Slow exhale", "Gentle pace", "Not a treatment"],
    difficulty: "beginner",
    phases: [
      { type: "inhale", duration: 2, label: "Nose Inhale" },
      { type: "exhale", duration: 4, label: "Pursed Exhale" },
    ],
    totalDuration: 6,
  },
  {
    id: "energizing-breath",
    name: "Energizing Breath (2-1-4-1)",
    description: "Quick inhale, short hold, longer exhale. Some people use livelier patterns in the morning.",
    benefits: ["Lively rhythm", "Morning practice", "Short cycle"],
    difficulty: "intermediate",
    phases: [
      { type: "inhale", duration: 2, label: "Quick Inhale" },
      { type: "hold", duration: 1, label: "Hold" },
      { type: "exhale", duration: 4, label: "Controlled Exhale" },
      { type: "hold-after-exhale", duration: 1, label: "Hold" },
    ],
    totalDuration: 8,
  },
  {
    id: "4-4-6-2",
    name: "Sleep Breath (4-4-6-2)",
    description: "A slow pattern with an extended exhale and brief pause, often used as part of a bedtime wind-down.",
    benefits: ["Bedtime wind-down", "Slow rhythm", "Gentle pace"],
    difficulty: "beginner",
    phases: [
      { type: "inhale", duration: 4, label: "Breathe In" },
      { type: "hold", duration: 4, label: "Hold" },
      { type: "exhale", duration: 6, label: "Slow Exhale" },
      { type: "hold-after-exhale", duration: 2, label: "Rest" },
    ],
    totalDuration: 16,
  },
];

// Unlock thresholds must match src/lib/progression.ts (intermediate: 10, advanced: 25
// total completed sessions). They are duplicated here, reading the same
// localStorage key, because progression.ts imports from this file — importing
// it back would be circular. This guard lives in getTechniqueById so that
// EVERY entry point is covered, not just the technique cards: a direct
// /session?technique=wim-hof URL, a playlist step, a program day, a friend
// challenge link, quick-resume and smart suggestions all resolve the
// technique through here. A locked preset resolves to undefined, and callers
// already fall back to the first (beginner) technique.
export const TECHNIQUE_UNLOCK_THRESHOLDS: Record<BreathingTechnique["difficulty"], number> = {
  beginner: 0,
  intermediate: 10,
  advanced: 25,
};

export function getTotalCompletedSessions(): number {
  try {
    if (typeof localStorage === "undefined") return 0;
    const raw = localStorage.getItem("breathe_progression");
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return 0;
    return parsed.reduce(
      (sum: number, p: { sessionsCompleted?: unknown }) =>
        sum + (typeof p?.sessionsCompleted === "number" && Number.isFinite(p.sessionsCompleted) ? p.sessionsCompleted : 0),
      0
    );
  } catch {
    return 0;
  }
}

export function isTechniqueUnlocked(
  technique: BreathingTechnique,
  totalSessions: number = getTotalCompletedSessions()
): boolean {
  // Techniques the user created themselves are always available to them.
  if (technique.isCustom) return true;
  return totalSessions >= (TECHNIQUE_UNLOCK_THRESHOLDS[technique.difficulty] ?? 0);
}

export function getTechniqueById(id: string, customTechniques: BreathingTechnique[] = []): BreathingTechnique | undefined {
  const technique = [...PRESET_TECHNIQUES, ...customTechniques].find((t) => t.id === id);
  if (!technique) return undefined;
  if (!isTechniqueUnlocked(technique)) return undefined;
  return technique;
}

export function getCycleDuration(technique: BreathingTechnique): number {
  if (technique.totalDuration !== undefined) return technique.totalDuration;
  const duration = technique.phases.reduce((sum, p) => sum + p.duration, 0);
  technique.totalDuration = duration;
  return duration;
}

/**
 * For pyramid breathing: returns scaled phases for a given round.
 * Round 0..steps-1 ramps up, then mirrors back down.
 */
export function getPyramidPhasesForRound(technique: BreathingTechnique, round: number): BreathingPhase[] {
  if (!technique.pyramid) return technique.phases;
  const { startMultiplier, peakMultiplier, steps } = technique.pyramid;
  // Create a triangle pattern: 0,1,...,steps-1,steps-2,...,0
  const totalCycleLen = steps * 2 - 1;
  const pos = round % totalCycleLen;
  const mirroredPos = pos < steps ? pos : totalCycleLen - 1 - pos;
  const t = steps > 1 ? mirroredPos / (steps - 1) : 0;
  const multiplier = startMultiplier + t * (peakMultiplier - startMultiplier);

  return technique.phases.map(p => ({
    ...p,
    duration: Math.round(p.duration * multiplier),
  }));
}

// Focus Analytics System Types

export interface User {
  id: string
  name: string
}

export interface DailyLog {
  date: string // YYYY-MM-DD
  totalHours: number // THr - manual input
  sleepHours: number // SlpHr - manual input
  workingHours: number // TWHr = THr - SlpHr
  effectiveHours: number // EHr = sum of weighted session durations
  lostHours: number // LostHr = TWHr - EHr
  efficiency: number // (EHr / TWHr) × 100
}

export interface Session {
  id: string
  date: string // YYYY-MM-DD
  startTime: Date
  endTime: Date | null
  duration: number // in minutes
  focusScore: number // 1-5
  weightedDuration: number // duration * score weight
  breakCount: number
  distractionCount: number
  isCompleted: boolean
}

export interface TimeDistribution {
  sessionId: string
  segment: "morning" | "noon" | "night"
  duration: number // in minutes
}

export interface Reflection {
  date: string // YYYY-MM-DD
  achievements: string
  improvements: string
}

// Score weights for focus scoring
export const FOCUS_SCORE_WEIGHTS: Record<number, number> = {
  1: 0.4,
  2: 0.6,
  3: 0.8,
  4: 0.9,
  5: 1.0,
}

// Time segment boundaries (in hours, 24-hour format)
export const TIME_SEGMENTS = {
  morning: { start: 6, end: 13 }, // 6 AM - 1 PM
  noon: { start: 13, end: 18 }, // 1 PM - 6 PM
  night: { start: 18, end: 6 }, // 6 PM - 6 AM (next day)
}

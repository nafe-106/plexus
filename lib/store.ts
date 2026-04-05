"use client"

import type { DailyLog, Session, Reflection, User, TimeDistribution } from "./types"
import { FOCUS_SCORE_WEIGHTS, TIME_SEGMENTS } from "./types"

const STORAGE_KEYS = {
  user: "focus-analytics-user",
  dailyLogs: "focus-analytics-daily-logs",
  sessions: "focus-analytics-sessions",
  reflections: "focus-analytics-reflections",
}

// Helper to safely access localStorage
function getStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

function setStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error("Error saving to localStorage:", error)
  }
}

// User functions
export function getUser(): User {
  return getStorage<User>(STORAGE_KEYS.user, { id: "1", name: "User" })
}

export function updateUser(user: Partial<User>): User {
  const current = getUser()
  const updated = { ...current, ...user }
  setStorage(STORAGE_KEYS.user, updated)
  return updated
}

// Daily Logs functions
export function getDailyLogs(): DailyLog[] {
  return getStorage<DailyLog[]>(STORAGE_KEYS.dailyLogs, [])
}

export function getDailyLog(date: string): DailyLog | undefined {
  const logs = getDailyLogs()
  return logs.find((log) => log.date === date)
}

export function saveDailyLog(log: DailyLog): DailyLog {
  const logs = getDailyLogs()
  const index = logs.findIndex((l) => l.date === log.date)
  if (index >= 0) {
    logs[index] = log
  } else {
    logs.push(log)
  }
  setStorage(STORAGE_KEYS.dailyLogs, logs)
  return log
}

export function calculateDailyMetrics(
  date: string,
  totalHours: number,
  sleepHours: number
): DailyLog {
  const sessions = getSessionsByDate(date)
  const effectiveHours = sessions.reduce(
    (sum, s) => sum + (s.isCompleted ? s.weightedDuration / 60 : 0),
    0
  )
  const workingHours = Math.max(0, totalHours - sleepHours)
  const lostHours = Math.max(0, workingHours - effectiveHours)
  const efficiency = workingHours > 0 ? (effectiveHours / workingHours) * 100 : 0

  return {
    date,
    totalHours,
    sleepHours,
    workingHours,
    effectiveHours: Number(effectiveHours.toFixed(2)),
    lostHours: Number(lostHours.toFixed(2)),
    efficiency: Number(efficiency.toFixed(1)),
  }
}

// Sessions functions
export function getSessions(): Session[] {
  const sessions = getStorage<Session[]>(STORAGE_KEYS.sessions, [])
  return sessions.map((s) => ({
    ...s,
    startTime: new Date(s.startTime),
    endTime: s.endTime ? new Date(s.endTime) : null,
  }))
}

export function getSessionsByDate(date: string): Session[] {
  return getSessions().filter((s) => s.date === date)
}

export function saveSession(session: Session): Session {
  const sessions = getSessions()
  const index = sessions.findIndex((s) => s.id === session.id)
  if (index >= 0) {
    sessions[index] = session
  } else {
    sessions.push(session)
  }
  setStorage(STORAGE_KEYS.sessions, sessions)
  return session
}

export function createSession(): Session {
  const now = new Date()
  const session: Session = {
    id: crypto.randomUUID(),
    date: now.toISOString().split("T")[0],
    startTime: now,
    endTime: null,
    duration: 0,
    focusScore: 0,
    weightedDuration: 0,
    breakCount: 0,
    distractionCount: 0,
    isCompleted: false,
  }
  return saveSession(session)
}

export function completeSession(
  sessionId: string,
  focusScore: number
): Session | undefined {
  const sessions = getSessions()
  const session = sessions.find((s) => s.id === sessionId)
  if (!session) return undefined

  const endTime = new Date()
  const duration = Math.round((endTime.getTime() - session.startTime.getTime()) / 60000)
  const weightedDuration = duration * (FOCUS_SCORE_WEIGHTS[focusScore] || 0.5)

  const updated: Session = {
    ...session,
    endTime,
    duration,
    focusScore,
    weightedDuration: Number(weightedDuration.toFixed(2)),
    isCompleted: true,
  }

  saveSession(updated)
  return updated
}

// Calculate time distribution for a session
export function calculateTimeDistribution(session: Session): TimeDistribution[] {
  if (!session.endTime) return []

  const distributions: TimeDistribution[] = []
  const start = session.startTime
  const end = session.endTime

  // Helper to get segment for an hour
  const getSegment = (hour: number): "morning" | "noon" | "night" => {
    if (hour >= TIME_SEGMENTS.morning.start && hour < TIME_SEGMENTS.morning.end) {
      return "morning"
    }
    if (hour >= TIME_SEGMENTS.noon.start && hour < TIME_SEGMENTS.noon.end) {
      return "noon"
    }
    return "night"
  }

  // Split session into segments
  let current = new Date(start)
  while (current < end) {
    const segment = getSegment(current.getHours())
    let segmentEnd: Date

    if (segment === "morning") {
      segmentEnd = new Date(current)
      segmentEnd.setHours(TIME_SEGMENTS.morning.end, 0, 0, 0)
    } else if (segment === "noon") {
      segmentEnd = new Date(current)
      segmentEnd.setHours(TIME_SEGMENTS.noon.end, 0, 0, 0)
    } else {
      segmentEnd = new Date(current)
      if (current.getHours() >= TIME_SEGMENTS.night.start) {
        segmentEnd.setDate(segmentEnd.getDate() + 1)
        segmentEnd.setHours(TIME_SEGMENTS.night.end, 0, 0, 0)
      } else {
        segmentEnd.setHours(TIME_SEGMENTS.morning.start, 0, 0, 0)
      }
    }

    const actualEnd = segmentEnd > end ? end : segmentEnd
    const duration = Math.round((actualEnd.getTime() - current.getTime()) / 60000)

    if (duration > 0) {
      const existing = distributions.find((d) => d.segment === segment)
      if (existing) {
        existing.duration += duration
      } else {
        distributions.push({
          sessionId: session.id,
          segment,
          duration,
        })
      }
    }

    current = actualEnd
  }

  return distributions
}

// Get aggregated time distribution for a date
export function getTimeDistributionByDate(
  date: string
): { morning: number; noon: number; night: number } {
  const sessions = getSessionsByDate(date).filter((s) => s.isCompleted)
  const result = { morning: 0, noon: 0, night: 0 }

  for (const session of sessions) {
    const distributions = calculateTimeDistribution(session)
    for (const dist of distributions) {
      result[dist.segment] += dist.duration
    }
  }

  return result
}

// Reflections functions
export function getReflections(): Reflection[] {
  return getStorage<Reflection[]>(STORAGE_KEYS.reflections, [])
}

export function getReflection(date: string): Reflection | undefined {
  return getReflections().find((r) => r.date === date)
}

export function saveReflection(reflection: Reflection): Reflection {
  const reflections = getReflections()
  const index = reflections.findIndex((r) => r.date === reflection.date)
  if (index >= 0) {
    reflections[index] = reflection
  } else {
    reflections.push(reflection)
  }
  setStorage(STORAGE_KEYS.reflections, reflections)
  return reflection
}

// Get last 7 days data for charts
export function getLast7DaysData(): {
  date: string
  effectiveHours: number
  efficiency: number
}[] {
  const logs = getDailyLogs()
  const result: { date: string; effectiveHours: number; efficiency: number }[] = []

  for (let i = 6; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split("T")[0]
    const log = logs.find((l) => l.date === dateStr)

    result.push({
      date: dateStr,
      effectiveHours: log?.effectiveHours || 0,
      efficiency: log?.efficiency || 0,
    })
  }

  return result
}

// Get weekly effective hours by day
export function getWeeklyEffectiveHours(): { day: string; hours: number }[] {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  const result: { day: string; hours: number }[] = []

  const today = new Date()
  const dayOfWeek = today.getDay()
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7))

  for (let i = 0; i < 7; i++) {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    const dateStr = date.toISOString().split("T")[0]
    const sessions = getSessionsByDate(dateStr).filter((s) => s.isCompleted)
    const hours = sessions.reduce((sum, s) => sum + s.weightedDuration / 60, 0)

    result.push({
      day: days[i],
      hours: Number(hours.toFixed(1)),
    })
  }

  return result
}

// Reset all data
export function resetAllData(): void {
  if (typeof window === "undefined") return
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key))
}

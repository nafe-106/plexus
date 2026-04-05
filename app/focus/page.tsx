"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { AppLayout } from "@/components/app-layout"
import { FocusTimer } from "@/components/focus/focus-timer"
import { FocusScoreModal } from "@/components/focus/focus-score-modal"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createSession, completeSession, getSessionsByDate, saveSession } from "@/lib/store"
import type { Session } from "@/lib/types"
import { format } from "date-fns"
import { Clock, Target, Zap, TrendingUp, Coffee } from "lucide-react"
import { Bar, BarChart, ResponsiveContainer, Cell, PieChart, Pie } from "recharts"

// Draft data for focus page
const DRAFT_FOCUS_DATA = {
  currentSession: { elapsed: 50, total: 60 },
  dailyFocus: { hours: 5, sessions: [1, 1.5, 2.5] },
  breaksTaken: 2,
  workBreakRatio: { work: 85, break: 15 },
}

export default function FocusPage() {
  const [currentSession, setCurrentSession] = useState<Session | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [breakCount, setBreakCount] = useState(0)
  const [distractionCount, setDistractionCount] = useState(0)
  const [showScoreModal, setShowScoreModal] = useState(false)
  const [todaySessions, setTodaySessions] = useState<Session[]>([])
  const [mounted, setMounted] = useState(false)

  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const loadTodaySessions = useCallback(() => {
    const today = new Date().toISOString().split("T")[0]
    setTodaySessions(getSessionsByDate(today).filter((s) => s.isCompleted))
  }, [])

  useEffect(() => {
    setMounted(true)
    loadTodaySessions()
  }, [loadTodaySessions])

  useEffect(() => {
    if (isRunning && !isPaused) {
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1)
      }, 1000)
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [isRunning, isPaused])

  const handleStart = () => {
    const session = createSession()
    setCurrentSession(session)
    setIsRunning(true)
    setIsPaused(false)
    setElapsedTime(0)
    setBreakCount(0)
    setDistractionCount(0)
  }

  const handlePause = () => {
    setIsPaused(true)
  }

  const handleResume = () => {
    setIsPaused(false)
  }

  const handleStop = () => {
    if (currentSession && elapsedTime > 0) {
      setShowScoreModal(true)
    } else {
      resetTimer()
    }
  }

  const handleBreak = () => {
    if (isPaused) {
      setBreakCount((prev) => prev + 1)
      if (currentSession) {
        const updated = { ...currentSession, breakCount: breakCount + 1 }
        saveSession(updated)
        setCurrentSession(updated)
      }
    }
  }

  const handleDistraction = () => {
    setDistractionCount((prev) => prev + 1)
    if (currentSession) {
      const updated = { ...currentSession, distractionCount: distractionCount + 1 }
      saveSession(updated)
      setCurrentSession(updated)
    }
  }

  const handleScoreSubmit = (score: number) => {
    if (currentSession) {
      completeSession(currentSession.id, score)
      loadTodaySessions()
    }
    setShowScoreModal(false)
    resetTimer()
  }

  const handleScoreCancel = () => {
    setShowScoreModal(false)
    resetTimer()
  }

  const resetTimer = () => {
    setCurrentSession(null)
    setIsRunning(false)
    setIsPaused(false)
    setElapsedTime(0)
    setBreakCount(0)
    setDistractionCount(0)
  }

  const totalEffectiveHours = todaySessions.reduce(
    (sum, s) => sum + s.weightedDuration / 60,
    0
  )

  const avgFocusScore = todaySessions.length > 0
    ? todaySessions.reduce((sum, s) => sum + s.focusScore, 0) / todaySessions.length
    : 0

  // Session duration bar chart data (use draft data if no real sessions)
  const sessionChartData = todaySessions.length > 0
    ? todaySessions.map((s, i) => ({ name: `S${i + 1}`, hours: s.duration / 60 }))
    : DRAFT_FOCUS_DATA.dailyFocus.sessions.map((h, i) => ({ name: `S${i + 1}`, hours: h }))

  // Work/Break pie chart data
  const pieData = [
    { name: "Work", value: DRAFT_FOCUS_DATA.workBreakRatio.work, color: "#3b82f6" },
    { name: "Break", value: DRAFT_FOCUS_DATA.workBreakRatio.break, color: "#f59e0b" },
  ]

  if (!mounted) {
    return (
      <AppLayout title="Focus Session">
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Focus Session">
      <div className="mx-auto max-w-6xl">
        {/* Stats Row with Charts */}
        <div className="mb-8 grid gap-5 grid-cols-2 lg:grid-cols-4">
          {/* Current Session Card with Progress Bar */}
          <FocusStatCard
            icon={<Clock className="h-5 w-5 text-primary" />}
            value={isRunning ? `${Math.floor(elapsedTime / 60)}` : DRAFT_FOCUS_DATA.currentSession.elapsed.toString()}
            unit="min"
            label="Current Session"
          >
            <div className="mt-3 w-full">
              <div className="h-2.5 rounded-full bg-secondary overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-300"
                  style={{ 
                    width: `${isRunning 
                      ? Math.min((elapsedTime / 60 / 60) * 100, 100) 
                      : (DRAFT_FOCUS_DATA.currentSession.elapsed / DRAFT_FOCUS_DATA.currentSession.total) * 100
                    }%` 
                  }}
                />
              </div>
              <p className="text-[10px] text-muted-foreground mt-1 text-right">
                {isRunning ? "60" : DRAFT_FOCUS_DATA.currentSession.total} min goal
              </p>
            </div>
          </FocusStatCard>

          {/* Daily Focus with Bar Chart */}
          <FocusStatCard
            icon={<Target className="h-5 w-5 text-emerald-400" />}
            value={todaySessions.length > 0 ? totalEffectiveHours.toFixed(1) : DRAFT_FOCUS_DATA.dailyFocus.hours.toString()}
            unit="h"
            label="Daily Focus"
          >
            <div className="mt-2 h-12 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sessionChartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <Bar dataKey="hours" radius={[3, 3, 0, 0]} maxBarSize={20}>
                    {sessionChartData.map((_, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={`hsl(${160 + index * 20}, 80%, 45%)`}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </FocusStatCard>

          {/* Breaks Taken with Pie Chart */}
          <FocusStatCard
            icon={<Coffee className="h-5 w-5 text-amber-400" />}
            value={breakCount > 0 ? breakCount.toString() : DRAFT_FOCUS_DATA.breaksTaken.toString()}
            unit=""
            label="Breaks Taken"
          >
            <div className="mt-2 h-12 w-full flex items-center justify-center">
              <PieChart width={60} height={48}>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={12}
                  outerRadius={22}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
              <div className="flex flex-col gap-0.5 ml-2">
                <span className="text-[9px] text-muted-foreground flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Work
                </span>
                <span className="text-[9px] text-muted-foreground flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  Break
                </span>
              </div>
            </div>
          </FocusStatCard>

          {/* Efficiency */}
          <FocusStatCard
            icon={<TrendingUp className="h-5 w-5 text-blue-400" />}
            value={todaySessions.length > 0 ? Math.round((avgFocusScore / 5) * 100).toString() : "85"}
            unit="%"
            label="Efficiency"
          >
            <div className="mt-3 w-full">
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2.5 rounded-full bg-secondary overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                    style={{ width: `${todaySessions.length > 0 ? (avgFocusScore / 5) * 100 : 85}%` }}
                  />
                </div>
                <Zap className="h-4 w-4 text-blue-400" />
              </div>
            </div>
          </FocusStatCard>
        </div>

        {/* Timer - Centered and Prominent */}
        <div className="mb-8">
          <FocusTimer
            isRunning={isRunning}
            isPaused={isPaused}
            elapsedTime={elapsedTime}
            breakCount={breakCount}
            distractionCount={distractionCount}
            onStart={handleStart}
            onPause={handlePause}
            onResume={handleResume}
            onStop={handleStop}
            onBreak={handleBreak}
            onDistraction={handleDistraction}
          />
        </div>

        {/* Session History */}
        <Card className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/20">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/5 blur-3xl" />
          
          <CardHeader className="relative flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">
              Completed Sessions Today
            </CardTitle>
            <span className="rounded-full bg-gradient-to-r from-secondary to-secondary/50 px-3 py-1 text-xs text-muted-foreground border border-border/50">
              {todaySessions.length} sessions
            </span>
          </CardHeader>
          <CardContent className="relative">
            {todaySessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="mb-4 rounded-full bg-gradient-to-br from-secondary to-secondary/50 p-4 shadow-lg">
                  <Clock className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-lg font-medium text-foreground">No sessions yet</p>
                <p className="text-sm text-muted-foreground">
                  Start your first focus session above!
                </p>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {todaySessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between rounded-xl bg-gradient-to-br from-secondary/60 to-secondary/30 p-4 transition-all duration-200 hover:from-secondary/80 hover:to-secondary/50 border border-border/30 hover:shadow-lg"
                  >
                    <div>
                      <p className="font-medium text-foreground">
                        {format(session.startTime, "h:mm a")} -{" "}
                        {session.endTime && format(session.endTime, "h:mm a")}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Duration: {session.duration} mins
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-primary">
                          {(session.weightedDuration / 60).toFixed(2)}h
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Score: {session.focusScore}/5
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
          
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 opacity-50" />
        </Card>
      </div>

      {/* Score Modal */}
      <FocusScoreModal
        open={showScoreModal}
        duration={Math.round(elapsedTime / 60)}
        onSubmit={handleScoreSubmit}
        onCancel={handleScoreCancel}
      />
    </AppLayout>
  )
}

function FocusStatCard({
  icon,
  value,
  unit,
  label,
  children,
}: {
  icon: React.ReactNode
  value: string
  unit: string
  label: string
  children?: React.ReactNode
}) {
  return (
    <Card className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/20">
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/5 blur-2xl transition-opacity group-hover:opacity-75" />
      
      <CardContent className="relative p-4">
        <div className="flex items-start justify-between mb-1">
          <div className="rounded-lg bg-gradient-to-br from-secondary to-secondary/50 p-2.5 shadow-inner">
            {icon}
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-foreground">{value}</span>
            {unit && <span className="text-lg font-medium text-muted-foreground">{unit}</span>}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
        </div>
        {children}
      </CardContent>
      
      <div className="absolute bottom-0 left-0 h-0.5 w-full bg-gradient-to-r from-primary/50 to-accent/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </Card>
  )
}

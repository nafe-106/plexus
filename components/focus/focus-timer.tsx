"use client"

import { useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play, Pause, Square, RotateCcw, Coffee, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

interface FocusTimerProps {
  isRunning: boolean
  isPaused: boolean
  elapsedTime: number
  breakCount: number
  distractionCount: number
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onStop: () => void
  onBreak: () => void
  onDistraction: () => void
}

export function FocusTimer({
  isRunning,
  isPaused,
  elapsedTime,
  breakCount,
  distractionCount,
  onStart,
  onPause,
  onResume,
  onStop,
  onBreak,
  onDistraction,
}: FocusTimerProps) {
  const formatTime = useCallback((seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return {
      hours: hrs.toString().padStart(2, "0"),
      minutes: mins.toString().padStart(2, "0"),
      seconds: secs.toString().padStart(2, "0"),
    }
  }, [])

  const time = formatTime(elapsedTime)

  // Calculate progress for the ring (max 2 hours = 7200 seconds)
  const progressPercent = Math.min((elapsedTime / 7200) * 100, 100)
  const circumference = 2 * Math.PI * 140

  return (
    <Card className="group border-border/50 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:border-border hover:shadow-xl hover:shadow-primary/10">
      <CardContent className="flex flex-col items-center gap-8 py-12">
        {/* Timer Display with animated ring */}
        <div className="relative">
          {/* SVG Ring */}
          <svg className="h-80 w-80 -rotate-90 transform">
            <defs>
              <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
              <filter id="timerGlow">
                <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            {/* Background ring */}
            <circle
              cx="160"
              cy="160"
              r="140"
              fill="none"
              stroke="hsl(var(--secondary))"
              strokeWidth="8"
            />
            {/* Progress ring */}
            <circle
              cx="160"
              cy="160"
              r="140"
              fill="none"
              stroke="url(#timerGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (progressPercent / 100) * circumference}
              className="transition-all duration-300"
              filter={isRunning && !isPaused ? "url(#timerGlow)" : undefined}
            />
          </svg>

          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {/* Status badge */}
            {isRunning && (
              <div
                className={cn(
                  "mb-4 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider",
                  isPaused
                    ? "bg-amber-500/20 text-amber-400"
                    : "bg-primary/20 text-primary animate-pulse"
                )}
              >
                {isPaused ? "Paused" : "Focusing"}
              </div>
            )}
            
            {/* Time display */}
            <div className="flex items-baseline gap-1 font-mono">
              <span className="text-7xl font-bold text-foreground">{time.hours}</span>
              <span className="text-4xl text-muted-foreground">:</span>
              <span className="text-7xl font-bold text-foreground">{time.minutes}</span>
              <span className="text-4xl text-muted-foreground">:</span>
              <span className="text-7xl font-bold text-foreground">{time.seconds}</span>
            </div>

            {/* Elapsed label */}
            {!isRunning && (
              <p className="mt-4 text-sm text-muted-foreground">Ready to focus</p>
            )}
          </div>
        </div>

        {/* Main Control Buttons */}
        <div className="flex items-center gap-4">
          {!isRunning ? (
            <Button
              size="lg"
              onClick={onStart}
              className="h-14 gap-3 rounded-xl bg-gradient-to-r from-primary to-accent px-10 text-lg font-semibold shadow-lg shadow-primary/25 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary/30"
            >
              <Play className="h-6 w-6" />
              Start
            </Button>
          ) : (
            <>
              {isPaused ? (
                <Button
                  size="lg"
                  onClick={onResume}
                  className="h-14 gap-3 rounded-xl bg-gradient-to-r from-primary to-accent px-8 text-lg font-semibold shadow-lg shadow-primary/25 transition-all duration-300 hover:scale-105"
                >
                  <Play className="h-6 w-6" />
                  Resume
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={onPause}
                  className="h-14 gap-3 rounded-xl px-8 text-lg font-semibold transition-all duration-300 hover:scale-105"
                >
                  <Pause className="h-6 w-6" />
                  Pause
                </Button>
              )}
              <Button
                size="lg"
                variant="destructive"
                onClick={onStop}
                className="h-14 gap-3 rounded-xl px-8 text-lg font-semibold shadow-lg shadow-destructive/25 transition-all duration-300 hover:scale-105"
              >
                <Square className="h-6 w-6" />
                Stop
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  onStop()
                  setTimeout(onStart, 100)
                }}
                className="h-14 rounded-xl px-6 transition-all duration-300 hover:scale-105"
              >
                <RotateCcw className="h-6 w-6" />
              </Button>
            </>
          )}
        </div>

        {/* Secondary Controls */}
        {isRunning && (
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={onBreak}
              className="gap-2 rounded-xl transition-all duration-200 hover:bg-secondary"
              disabled={!isPaused}
            >
              <Coffee className="h-4 w-4" />
              Log Break ({breakCount})
            </Button>
            <Button
              variant="outline"
              onClick={onDistraction}
              className="gap-2 rounded-xl border-amber-500/50 text-amber-400 transition-all duration-200 hover:bg-amber-500/10"
            >
              <AlertTriangle className="h-4 w-4" />
              Distraction ({distractionCount})
            </Button>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid w-full max-w-sm grid-cols-3 gap-4">
          <StatCard
            value={Math.floor(elapsedTime / 60)}
            label="Minutes"
            color="text-primary"
          />
          <StatCard
            value={breakCount}
            label="Breaks"
            color="text-emerald-400"
          />
          <StatCard
            value={distractionCount}
            label="Distractions"
            color="text-amber-400"
          />
        </div>
      </CardContent>
    </Card>
  )
}

function StatCard({
  value,
  label,
  color,
}: {
  value: number
  label: string
  color: string
}) {
  return (
    <div className="rounded-xl bg-secondary/50 p-4 text-center transition-all duration-200 hover:bg-secondary">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

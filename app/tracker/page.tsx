"use client"

import { useState, useEffect, useCallback } from "react"
import { AppLayout } from "@/components/app-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { MetricCard } from "@/components/dashboard/metric-card"
import { EfficiencyGauge } from "@/components/dashboard/efficiency-gauge"
import {
  getDailyLog,
  saveDailyLog,
  calculateDailyMetrics,
  getSessionsByDate,
  getReflection,
  saveReflection,
  getTimeDistributionByDate,
} from "@/lib/store"
import type { DailyLog, Session, Reflection } from "@/lib/types"
import { format } from "date-fns"
import { Save, Clock, Sun, Sunset, Moon } from "lucide-react"

export default function TrackerPage() {
  const [todayLog, setTodayLog] = useState<DailyLog | null>(null)
  const [totalHours, setTotalHours] = useState("24")
  const [sleepHours, setSleepHours] = useState("7")
  const [sessions, setSessions] = useState<Session[]>([])
  const [reflection, setReflection] = useState<Reflection>({
    date: "",
    achievements: "",
    improvements: "",
  })
  const [timeDistribution, setTimeDistribution] = useState({
    morning: 0,
    noon: 0,
    night: 0,
  })
  const [mounted, setMounted] = useState(false)
  const [saved, setSaved] = useState(false)

  const today = new Date().toISOString().split("T")[0]

  const loadData = useCallback(() => {
    const log = getDailyLog(today)
    if (log) {
      setTodayLog(log)
      setTotalHours(log.totalHours.toString())
      setSleepHours(log.sleepHours.toString())
    }

    setSessions(getSessionsByDate(today))

    const existingReflection = getReflection(today)
    if (existingReflection) {
      setReflection(existingReflection)
    } else {
      setReflection({ date: today, achievements: "", improvements: "" })
    }

    setTimeDistribution(getTimeDistributionByDate(today))
  }, [today])

  useEffect(() => {
    setMounted(true)
    loadData()
  }, [loadData])

  const handleSaveHours = () => {
    const th = parseFloat(totalHours) || 24
    const sh = parseFloat(sleepHours) || 7
    const metrics = calculateDailyMetrics(today, th, sh)
    saveDailyLog(metrics)
    setTodayLog(metrics)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleSaveReflection = () => {
    saveReflection(reflection)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const totalDistributionMins =
    timeDistribution.morning + timeDistribution.noon + timeDistribution.night
  const morningPercent =
    totalDistributionMins > 0
      ? (timeDistribution.morning / totalDistributionMins) * 100
      : 0
  const noonPercent =
    totalDistributionMins > 0
      ? (timeDistribution.noon / totalDistributionMins) * 100
      : 0
  const nightPercent =
    totalDistributionMins > 0
      ? (timeDistribution.night / totalDistributionMins) * 100
      : 0

  if (!mounted) {
    return (
      <AppLayout title="Daily Tracker">
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Daily Tracker">
      {/* Date Header */}
      <div className="mb-6">
        <p className="text-lg text-muted-foreground">
          {format(new Date(), "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Input & Time Distribution */}
        <div className="space-y-6">
          {/* Hours Input */}
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Daily Hours Input
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="totalHours">Total Hours in Day</Label>
                <Input
                  id="totalHours"
                  type="number"
                  value={totalHours}
                  onChange={(e) => setTotalHours(e.target.value)}
                  min="0"
                  max="24"
                  step="0.5"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sleepHours">Sleep Hours</Label>
                <Input
                  id="sleepHours"
                  type="number"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  min="0"
                  max="24"
                  step="0.5"
                />
              </div>
              <Button onClick={handleSaveHours} className="w-full gap-2">
                <Save className="h-4 w-4" />
                {saved ? "Saved!" : "Calculate & Save"}
              </Button>
            </CardContent>
          </Card>

          {/* Time Distribution */}
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Time Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sun className="h-4 w-4 text-amber-400" />
                    <span className="text-sm text-foreground">
                      Morning (6AM-1PM)
                    </span>
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {(timeDistribution.morning / 60).toFixed(1)} hrs
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{ width: `${morningPercent}%` }}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sunset className="h-4 w-4 text-orange-400" />
                    <span className="text-sm text-foreground">
                      Noon (1PM-6PM)
                    </span>
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {(timeDistribution.noon / 60).toFixed(1)} hrs
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-orange-400 transition-all"
                    style={{ width: `${noonPercent}%` }}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Moon className="h-4 w-4 text-indigo-400" />
                    <span className="text-sm text-foreground">
                      Night (6PM-6AM)
                    </span>
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {(timeDistribution.night / 60).toFixed(1)} hrs
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-indigo-400 transition-all"
                    style={{ width: `${nightPercent}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle Column: Metrics */}
        <div className="space-y-4">
          <MetricCard
            title="Working Hours"
            value={todayLog?.workingHours.toFixed(1) || "0.0"}
            unit="hrs"
            subtitle="THr - SlpHr"
            variant="primary"
          />
          <MetricCard
            title="Effective Hours"
            value={todayLog?.effectiveHours.toFixed(1) || "0.0"}
            unit="hrs"
            subtitle="From focus sessions"
            variant="success"
          />
          <MetricCard
            title="Lost Hours"
            value={todayLog?.lostHours.toFixed(1) || "0.0"}
            unit="hrs"
            subtitle="TWHr - EHr"
            variant="warning"
          />
          <EfficiencyGauge
            value={todayLog?.efficiency || 0}
            title="Daily Efficiency"
          />
        </div>

        {/* Right Column: Sessions & Reflections */}
        <div className="space-y-6">
          {/* Session Logs */}
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <Clock className="h-4 w-4" />
                Session Logs
              </CardTitle>
            </CardHeader>
            <CardContent>
              {sessions.filter((s) => s.isCompleted).length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No sessions recorded today.
                </p>
              ) : (
                <div className="max-h-48 space-y-2 overflow-y-auto">
                  {sessions
                    .filter((s) => s.isCompleted)
                    .map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between rounded-lg bg-secondary p-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {format(session.startTime, "h:mm a")} -{" "}
                            {session.endTime &&
                              format(session.endTime, "h:mm a")}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Score: {session.focusScore}/5
                          </p>
                        </div>
                        <p className="text-sm font-medium text-primary">
                          {session.duration} min
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Reflections */}
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Daily Reflection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="achievements">
                  Achievements (e.g., Finished Calculus)
                </Label>
                <Textarea
                  id="achievements"
                  value={reflection.achievements}
                  onChange={(e) =>
                    setReflection({ ...reflection, achievements: e.target.value })
                  }
                  placeholder="What did you accomplish today?"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="improvements">
                  Areas of Improvement (e.g., More sleep)
                </Label>
                <Textarea
                  id="improvements"
                  value={reflection.improvements}
                  onChange={(e) =>
                    setReflection({ ...reflection, improvements: e.target.value })
                  }
                  placeholder="What could be better?"
                  rows={3}
                />
              </div>
              <Button
                onClick={handleSaveReflection}
                variant="secondary"
                className="w-full gap-2"
              >
                <Save className="h-4 w-4" />
                Save Reflection
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}

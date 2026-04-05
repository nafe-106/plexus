"use client"

import { useState, useEffect, useCallback } from "react"
import { AppLayout } from "@/components/app-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  getDailyLogs,
  getSessionsByDate,
  getReflection,
  getTimeDistributionByDate,
} from "@/lib/store"
import type { DailyLog, Session, Reflection } from "@/lib/types"
import { format, parseISO, subDays, isAfter } from "date-fns"
import { ChevronDown, ChevronUp, Sun, Sunset, Moon, Clock, TrendingUp, Zap, Calendar } from "lucide-react"
import { Bar, BarChart, ResponsiveContainer, Cell } from "recharts"

// Draft history data for demonstration
const DRAFT_HISTORY_DATA = [
  { day: "Monday", date: "2024-04-22", total: 7, lost: 1, efficiency: 85, morning: 3, noon: 2, night: 2 },
  { day: "Tuesday", date: "2024-04-23", total: 6, lost: 0.5, efficiency: 90, morning: 2, noon: 2, night: 2 },
  { day: "Wednesday", date: "2024-04-24", total: 8, lost: 2, efficiency: 75, morning: 3, noon: 3, night: 2 },
  { day: "Thursday", date: "2024-04-25", total: 7, lost: 1, efficiency: 86, morning: 2.5, noon: 2.5, night: 2 },
  { day: "Friday", date: "2024-04-26", total: 6, lost: 1.5, efficiency: 78, morning: 2, noon: 2, night: 2 },
  { day: "Saturday", date: "2024-04-27", total: 5, lost: 0.5, efficiency: 90, morning: 2, noon: 1.5, night: 1.5 },
  { day: "Sunday", date: "2024-04-28", total: 5, lost: 1, efficiency: 80, morning: 1.5, noon: 2, night: 1.5 },
]

interface ExpandedRowData {
  sessions: Session[]
  reflection: Reflection | undefined
  timeDistribution: { morning: number; noon: number; night: number }
}

export default function HistoryPage() {
  const [logs, setLogs] = useState<DailyLog[]>([])
  const [filter, setFilter] = useState("all")
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [expandedData, setExpandedData] = useState<ExpandedRowData | null>(null)
  const [mounted, setMounted] = useState(false)

  const loadLogs = useCallback(() => {
    let allLogs = getDailyLogs()
    allLogs.sort((a, b) => b.date.localeCompare(a.date))

    const today = new Date()
    if (filter === "week") {
      const weekAgo = subDays(today, 7)
      allLogs = allLogs.filter((log) => {
        const logDate = parseISO(log.date)
        return isAfter(logDate, weekAgo) || log.date === format(weekAgo, "yyyy-MM-dd")
      })
    } else if (filter === "month") {
      const monthAgo = subDays(today, 30)
      allLogs = allLogs.filter((log) => {
        const logDate = parseISO(log.date)
        return isAfter(logDate, monthAgo) || log.date === format(monthAgo, "yyyy-MM-dd")
      })
    }

    setLogs(allLogs)
  }, [filter])

  useEffect(() => {
    setMounted(true)
    loadLogs()
  }, [loadLogs])

  const handleRowClick = (date: string) => {
    if (expandedRow === date) {
      setExpandedRow(null)
      setExpandedData(null)
    } else {
      setExpandedRow(date)
      setExpandedData({
        sessions: getSessionsByDate(date).filter((s) => s.isCompleted),
        reflection: getReflection(date),
        timeDistribution: getTimeDistributionByDate(date),
      })
    }
  }

  const getEfficiencyColor = (efficiency: number) => {
    if (efficiency >= 80) return "text-emerald-400"
    if (efficiency >= 60) return "text-blue-400"
    if (efficiency >= 40) return "text-amber-400"
    return "text-red-400"
  }

  const getEfficiencyBg = (efficiency: number) => {
    if (efficiency >= 80) return "from-emerald-500 to-emerald-600"
    if (efficiency >= 60) return "from-blue-500 to-blue-600"
    if (efficiency >= 40) return "from-amber-500 to-amber-600"
    return "from-red-500 to-red-600"
  }

  // Use draft data if no real logs
  const displayLogs = logs.length > 0 ? logs : []
  const useDraftData = logs.length === 0

  if (!mounted) {
    return (
      <AppLayout title="History">
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="History">
      {/* Filters */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground">
          View your productivity history and analytics
        </p>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-44 rounded-xl bg-card border-border/50">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="week">Last 7 Days</SelectItem>
            <SelectItem value="month">Last 30 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Stats */}
      <div className="mb-8 grid gap-5 md:grid-cols-4">
        <SummaryCard
          icon={<Clock className="h-5 w-5 text-primary" />}
          value={useDraftData 
            ? `${(DRAFT_HISTORY_DATA.reduce((s, d) => s + d.total - d.lost, 0) / 7).toFixed(1)}h`
            : `${(displayLogs.reduce((sum, l) => sum + l.effectiveHours, 0) / Math.max(displayLogs.length, 1)).toFixed(1)}h`
          }
          label="Avg. Effective Hours"
          trend={[5, 5.5, 6, 5.8, 6.2, 5.9, 6]}
        />
        <SummaryCard
          icon={<TrendingUp className="h-5 w-5 text-emerald-400" />}
          value={useDraftData
            ? `${Math.round(DRAFT_HISTORY_DATA.reduce((s, d) => s + d.efficiency, 0) / 7)}%`
            : `${(displayLogs.reduce((sum, l) => sum + l.efficiency, 0) / Math.max(displayLogs.length, 1)).toFixed(0)}%`
          }
          label="Avg. Efficiency"
          trend={[78, 82, 80, 85, 83, 86, 84]}
        />
        <SummaryCard
          icon={<Zap className="h-5 w-5 text-amber-400" />}
          value={useDraftData
            ? `${DRAFT_HISTORY_DATA.reduce((s, d) => s + d.lost, 0).toFixed(1)}h`
            : `${displayLogs.reduce((sum, l) => sum + l.lostHours, 0).toFixed(1)}h`
          }
          label="Total Lost Hours"
          trend={[1.5, 1, 2, 1.5, 1, 0.5, 1]}
        />
        <SummaryCard
          icon={<Calendar className="h-5 w-5 text-blue-400" />}
          value={useDraftData ? "7" : displayLogs.length.toString()}
          label="Days Tracked"
          trend={[1, 2, 3, 4, 5, 6, 7]}
        />
      </div>

      {/* History Cards */}
      <div className="space-y-4">
        {useDraftData ? (
          // Render draft data
          DRAFT_HISTORY_DATA.map((draftLog) => (
            <HistoryCard
              key={draftLog.date}
              day={draftLog.day}
              date={draftLog.date}
              workingHours={draftLog.total}
              effectiveHours={draftLog.total - draftLog.lost}
              lostHours={draftLog.lost}
              efficiency={draftLog.efficiency}
              timeDistribution={{ morning: draftLog.morning, noon: draftLog.noon, night: draftLog.night }}
              isExpanded={expandedRow === draftLog.date}
              onToggle={() => setExpandedRow(expandedRow === draftLog.date ? null : draftLog.date)}
              getEfficiencyColor={getEfficiencyColor}
              getEfficiencyBg={getEfficiencyBg}
            />
          ))
        ) : displayLogs.length === 0 ? (
          <Card className="border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 rounded-full bg-gradient-to-br from-secondary to-secondary/50 p-6 shadow-lg">
                <Calendar className="h-12 w-12 text-muted-foreground" />
              </div>
              <p className="text-xl font-semibold text-foreground">No history yet</p>
              <p className="text-muted-foreground">
                Start tracking your productivity to see your history here.
              </p>
            </CardContent>
          </Card>
        ) : (
          displayLogs.map((log) => (
            <Collapsible
              key={log.date}
              open={expandedRow === log.date}
              onOpenChange={() => handleRowClick(log.date)}
            >
              <Card className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/20">
                <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/5 blur-3xl" />
                
                <CollapsibleTrigger className="w-full">
                  <CardContent className="relative p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="text-left">
                          <p className="text-lg font-semibold text-foreground">
                            {format(parseISO(log.date), "EEEE")}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {format(parseISO(log.date), "MMM d, yyyy")}
                          </p>
                        </div>
                        
                        {/* Mini bar chart for time distribution */}
                        <TimeDistributionMiniChart 
                          effective={log.effectiveHours}
                          lost={log.lostHours}
                          sleep={log.sleepHours}
                        />
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="hidden sm:grid grid-cols-4 gap-6 text-right">
                          <StatColumn label="Working" value={`${log.workingHours.toFixed(1)}h`} />
                          <StatColumn label="Effective" value={`${log.effectiveHours.toFixed(1)}h`} color="text-emerald-400" />
                          <StatColumn label="Lost" value={`${log.lostHours.toFixed(1)}h`} color="text-amber-400" />
                          <StatColumn label="Efficiency" value={`${log.efficiency.toFixed(0)}%`} color={getEfficiencyColor(log.efficiency)} bold />
                        </div>

                        <EfficiencyBadge value={log.efficiency} gradient={getEfficiencyBg(log.efficiency)} />

                        {expandedRow === log.date ? (
                          <ChevronUp className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  {expandedData && (
                    <ExpandedContent expandedData={expandedData} />
                  )}
                </CollapsibleContent>
                
                <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${getEfficiencyBg(log.efficiency)} opacity-50`} />
              </Card>
            </Collapsible>
          ))
        )}
      </div>
    </AppLayout>
  )
}

function HistoryCard({
  day,
  date,
  workingHours,
  effectiveHours,
  lostHours,
  efficiency,
  timeDistribution,
  isExpanded,
  onToggle,
  getEfficiencyColor,
  getEfficiencyBg,
}: {
  day: string
  date: string
  workingHours: number
  effectiveHours: number
  lostHours: number
  efficiency: number
  timeDistribution: { morning: number; noon: number; night: number }
  isExpanded: boolean
  onToggle: () => void
  getEfficiencyColor: (eff: number) => string
  getEfficiencyBg: (eff: number) => string
}) {
  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <Card className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/20">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/5 blur-3xl" />
        
        <CollapsibleTrigger className="w-full">
          <CardContent className="relative p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="text-left">
                  <p className="text-lg font-semibold text-foreground">{day}</p>
                  <p className="text-sm text-muted-foreground">
                    {format(parseISO(date), "MMM d, yyyy")}
                  </p>
                </div>
                
                <TimeDistributionMiniChart 
                  effective={effectiveHours}
                  lost={lostHours}
                  sleep={7}
                />
              </div>

              <div className="flex items-center gap-6">
                <div className="hidden sm:grid grid-cols-4 gap-6 text-right">
                  <StatColumn label="Working" value={`${workingHours.toFixed(1)}h`} />
                  <StatColumn label="Effective" value={`${effectiveHours.toFixed(1)}h`} color="text-emerald-400" />
                  <StatColumn label="Lost" value={`${lostHours.toFixed(1)}h`} color="text-amber-400" />
                  <StatColumn label="Efficiency" value={`${efficiency.toFixed(0)}%`} color={getEfficiencyColor(efficiency)} bold />
                </div>

                <EfficiencyBadge value={efficiency} gradient={getEfficiencyBg(efficiency)} />

                {isExpanded ? (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </CardContent>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="border-t border-border/50 bg-gradient-to-br from-secondary/10 to-secondary/5 p-6">
            <div className="grid gap-6 md:grid-cols-3">
              {/* Time Distribution with Bar Chart */}
              <Card className="border-border/50 bg-gradient-to-br from-card to-card/80">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                    <Clock className="h-4 w-4 text-primary" />
                    Time Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-24 w-full mb-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={[
                          { name: "Morning", hours: timeDistribution.morning, color: "#f59e0b" },
                          { name: "Noon", hours: timeDistribution.noon, color: "#3b82f6" },
                          { name: "Night", hours: timeDistribution.night, color: "#8b5cf6" },
                        ]}
                        margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
                      >
                        <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={40}>
                          <Cell fill="#f59e0b" />
                          <Cell fill="#3b82f6" />
                          <Cell fill="#8b5cf6" />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-between">
                    <TimeLabel icon={<Sun className="h-3 w-3" />} label="Morning" value={`${timeDistribution.morning}h`} color="text-amber-400" />
                    <TimeLabel icon={<Sunset className="h-3 w-3" />} label="Noon" value={`${timeDistribution.noon}h`} color="text-blue-400" />
                    <TimeLabel icon={<Moon className="h-3 w-3" />} label="Night" value={`${timeDistribution.night}h`} color="text-purple-400" />
                  </div>
                </CardContent>
              </Card>

              {/* Sessions Placeholder */}
              <Card className="border-border/50 bg-gradient-to-br from-card to-card/80">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                    <Zap className="h-4 w-4 text-emerald-400" />
                    Sessions (3)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[
                      { time: "9:00 AM", duration: "45 min", score: 4 },
                      { time: "1:30 PM", duration: "60 min", score: 5 },
                      { time: "4:00 PM", duration: "30 min", score: 3 },
                    ].map((session, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg bg-secondary/50 p-3 text-sm">
                        <span className="text-muted-foreground">{session.time}</span>
                        <span className="text-foreground font-medium">{session.duration}</span>
                        <span className="text-primary font-semibold">{session.score}/5</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Reflection Placeholder */}
              <Card className="border-border/50 bg-gradient-to-br from-card to-card/80">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                    <TrendingUp className="h-4 w-4 text-blue-400" />
                    Reflection
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="rounded-lg bg-emerald-500/10 p-3 border border-emerald-500/20">
                    <p className="text-xs font-medium text-emerald-400 mb-1">Achievements</p>
                    <p className="text-sm text-foreground">Completed main project tasks</p>
                  </div>
                  <div className="rounded-lg bg-amber-500/10 p-3 border border-amber-500/20">
                    <p className="text-xs font-medium text-amber-400 mb-1">Improvements</p>
                    <p className="text-sm text-foreground">Less social media during work</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </CollapsibleContent>
        
        <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${getEfficiencyBg(efficiency)} opacity-50`} />
      </Card>
    </Collapsible>
  )
}

function TimeDistributionMiniChart({
  effective,
  lost,
  sleep,
}: {
  effective: number
  lost: number
  sleep: number
}) {
  const data = [
    { name: "Effective", value: effective },
    { name: "Lost", value: lost },
    { name: "Sleep", value: sleep },
  ]
  const colors = ["#10b981", "#f59e0b", "#6366f1"]

  return (
    <div className="hidden md:flex items-end gap-1 h-12 px-2">
      <BarChart width={60} height={48} data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
        <Bar dataKey="value" radius={[3, 3, 0, 0]} maxBarSize={16}>
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={colors[index]} />
          ))}
        </Bar>
      </BarChart>
    </div>
  )
}

function StatColumn({ label, value, color, bold }: { label: string; value: string; color?: string; bold?: boolean }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={`${bold ? "font-bold" : "font-semibold"} ${color || "text-foreground"}`}>{value}</p>
    </div>
  )
}

function EfficiencyBadge({ value, gradient }: { value: number; gradient: string }) {
  return (
    <div className={`hidden lg:flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white font-bold shadow-lg shadow-primary/20`}>
      {value.toFixed(0)}
    </div>
  )
}

function TimeLabel({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className={color}>{icon}</span>
      <span className="text-[10px] text-muted-foreground">{label}</span>
      <span className={`text-xs font-semibold ${color}`}>{value}</span>
    </div>
  )
}

function SummaryCard({
  icon,
  value,
  label,
  trend,
}: {
  icon: React.ReactNode
  value: string
  label: string
  trend?: number[]
}) {
  return (
    <Card className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/20">
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/5 blur-2xl" />
      
      <CardContent className="relative flex items-center gap-4 p-5">
        <div className="rounded-xl bg-gradient-to-br from-secondary to-secondary/50 p-3 shadow-inner">
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
        {trend && (
          <div className="h-10 w-16">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend.map((v, i) => ({ v, i }))} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <Bar dataKey="v" fill="#3b82f6" radius={[2, 2, 0, 0]} opacity={0.6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
      
      <div className="absolute bottom-0 left-0 h-0.5 w-full bg-gradient-to-r from-primary/50 to-accent/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </Card>
  )
}

function ExpandedContent({ expandedData }: { expandedData: ExpandedRowData }) {
  return (
    <div className="border-t border-border/50 bg-gradient-to-br from-secondary/10 to-secondary/5 p-6">
      <div className="grid gap-6 md:grid-cols-3">
        {/* Time Distribution */}
        <Card className="border-border/50 bg-gradient-to-br from-card to-card/80">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Clock className="h-4 w-4 text-primary" />
              Time Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-20 w-full mb-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={[
                    { name: "Morning", hours: expandedData.timeDistribution.morning / 60 },
                    { name: "Noon", hours: expandedData.timeDistribution.noon / 60 },
                    { name: "Night", hours: expandedData.timeDistribution.night / 60 },
                  ]}
                  margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
                >
                  <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={40}>
                    <Cell fill="#f59e0b" />
                    <Cell fill="#3b82f6" />
                    <Cell fill="#8b5cf6" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              <TimeDistributionBar
                icon={<Sun className="h-4 w-4 text-amber-400" />}
                label="Morning"
                duration={expandedData.timeDistribution.morning}
                total={expandedData.timeDistribution.morning + expandedData.timeDistribution.noon + expandedData.timeDistribution.night}
                color="from-amber-500 to-orange-500"
              />
              <TimeDistributionBar
                icon={<Sunset className="h-4 w-4 text-blue-400" />}
                label="Noon"
                duration={expandedData.timeDistribution.noon}
                total={expandedData.timeDistribution.morning + expandedData.timeDistribution.noon + expandedData.timeDistribution.night}
                color="from-blue-500 to-indigo-500"
              />
              <TimeDistributionBar
                icon={<Moon className="h-4 w-4 text-purple-400" />}
                label="Night"
                duration={expandedData.timeDistribution.night}
                total={expandedData.timeDistribution.morning + expandedData.timeDistribution.noon + expandedData.timeDistribution.night}
                color="from-indigo-500 to-purple-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Sessions */}
        <Card className="border-border/50 bg-gradient-to-br from-card to-card/80">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Zap className="h-4 w-4 text-emerald-400" />
              Sessions ({expandedData.sessions.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {expandedData.sessions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No sessions recorded
              </p>
            ) : (
              <div className="max-h-40 space-y-2 overflow-y-auto pr-2">
                {expandedData.sessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between rounded-lg bg-gradient-to-r from-secondary/50 to-secondary/30 p-3 text-sm border border-border/30"
                  >
                    <span className="text-muted-foreground">
                      {format(session.startTime, "h:mm a")}
                    </span>
                    <span className="text-foreground font-medium">
                      {session.duration} min
                    </span>
                    <span className="text-primary font-semibold">
                      {session.focusScore}/5
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Reflection */}
        <Card className="border-border/50 bg-gradient-to-br from-card to-card/80">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <TrendingUp className="h-4 w-4 text-blue-400" />
              Reflection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {expandedData.reflection ? (
              <>
                {expandedData.reflection.achievements && (
                  <div className="rounded-lg bg-emerald-500/10 p-3 border border-emerald-500/20">
                    <p className="text-xs font-medium text-emerald-400 mb-1">
                      Achievements
                    </p>
                    <p className="text-sm text-foreground">
                      {expandedData.reflection.achievements}
                    </p>
                  </div>
                )}
                {expandedData.reflection.improvements && (
                  <div className="rounded-lg bg-amber-500/10 p-3 border border-amber-500/20">
                    <p className="text-xs font-medium text-amber-400 mb-1">
                      Improvements
                    </p>
                    <p className="text-sm text-foreground">
                      {expandedData.reflection.improvements}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No reflection recorded
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function TimeDistributionBar({
  icon,
  label,
  duration,
  total,
  color,
}: {
  icon: React.ReactNode
  label: string
  duration: number
  total: number
  color: string
}) {
  const percent = total > 0 ? (duration / total) * 100 : 0

  return (
    <div className="flex items-center gap-3">
      {icon}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-muted-foreground">{label}</span>
          <span className="text-xs font-medium text-foreground">{(duration / 60).toFixed(1)}h</span>
        </div>
        <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-500`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  )
}

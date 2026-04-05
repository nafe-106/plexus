"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AppLayout } from "@/components/app-layout"
import { EfficiencyGauge } from "@/components/dashboard/efficiency-gauge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Play, Clock, TrendingUp } from "lucide-react"
import {
  getDailyLog,
  getSessionsByDate,
} from "@/lib/store"
import type { DailyLog, Session } from "@/lib/types"
import { format } from "date-fns"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Line,
  LineChart,
  ComposedChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts"

// Draft data for demonstration - matching user's specifications
const DRAFT_DATA = {
  // Top row metric cards with mini charts
  totalStudyHours: { value: 5.5, unit: "hrs", subtitle: "Last 7 days" },
  totalWorkingHours: { value: 6.0, unit: "hrs", subtitle: "Last 7 days" },
  sleepHours: { value: 7.0, unit: "hrs", subtitle: "Last 7 days" },
  efficiencyPercent: { value: 76, unit: "%", subtitle: "Last 7 days" },
  
  // Performance Analytics - Line + Bar chart with efficiency per day
  performanceData: [
    { day: "Mon", efficiency: 70, hours: 5 },
    { day: "Tue", efficiency: 75, hours: 6 },
    { day: "Wed", efficiency: 80, hours: 5 },
    { day: "Thu", efficiency: 78, hours: 7 },
    { day: "Fri", efficiency: 82, hours: 6 },
    { day: "Sat", efficiency: 77, hours: 4 },
    { day: "Sun", efficiency: 78, hours: 5 },
  ],
  
  // Weekly Study Hours - Bar chart per day
  weeklyStudyHours: [
    { day: "M", hours: 4 },
    { day: "T", hours: 5 },
    { day: "W", hours: 3 },
    { day: "T", hours: 5 },
    { day: "F", hours: 4 },
    { day: "S", hours: 5 },
    { day: "S", hours: 4 },
  ],
  
  // Large efficiency gauge
  overallEfficiency: 76,
}

export default function DashboardPage() {
  const [todayLog, setTodayLog] = useState<DailyLog | null>(null)
  const [recentSessions, setRecentSessions] = useState<Session[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const today = new Date().toISOString().split("T")[0]
    const log = getDailyLog(today)
    setTodayLog(log || null)
    setRecentSessions(getSessionsByDate(today).slice(-5).reverse())
  }, [])

  if (!mounted) {
    return (
      <AppLayout title="Dashboard Overview">
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Dashboard Overview">
      {/* Top Section: 2x2 Metrics on left + Large Efficiency Gauge on right */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: 2x2 Metrics Grid with mini charts */}
        <div className="lg:col-span-2 grid gap-5 grid-cols-2">
          <StatCard
            title="Total Study Hours"
            value={DRAFT_DATA.totalStudyHours.value}
            unit={DRAFT_DATA.totalStudyHours.unit}
            subtitle={DRAFT_DATA.totalStudyHours.subtitle}
            color="blue"
            trendData={[4.5, 5.0, 5.2, 5.8, 5.3, 5.5, 5.5]}
          />
          <StatCard
            title="Total Working Hours"
            value={DRAFT_DATA.totalWorkingHours.value}
            unit={DRAFT_DATA.totalWorkingHours.unit}
            subtitle={DRAFT_DATA.totalWorkingHours.subtitle}
            color="teal"
            trendData={[5.5, 6.2, 5.8, 6.5, 6.0, 5.8, 6.0]}
          />
          <StatCard
            title="Sleep Hours"
            value={DRAFT_DATA.sleepHours.value}
            unit={DRAFT_DATA.sleepHours.unit}
            subtitle={DRAFT_DATA.sleepHours.subtitle}
            color="indigo"
            trendData={[7.5, 6.8, 7.2, 7.0, 6.5, 7.5, 7.0]}
          />
          <StatCard
            title="Efficiency"
            value={DRAFT_DATA.efficiencyPercent.value}
            unit={DRAFT_DATA.efficiencyPercent.unit}
            subtitle={DRAFT_DATA.efficiencyPercent.subtitle}
            color="green"
            trendData={[72, 74, 78, 75, 80, 74, 76]}
          />
        </div>

        {/* Right: Large Efficiency Gauge Card */}
        <div className="flex flex-col">
          <Card className="flex-1 group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/20">
            {/* Decorative elements */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -left-10 -bottom-10 h-48 w-48 rounded-full bg-accent/10 blur-3xl" />
            
            <CardHeader className="relative pb-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Efficiency
              </CardTitle>
            </CardHeader>
            <CardContent className="relative flex flex-col items-center pt-2">
              <EfficiencyGauge value={DRAFT_DATA.overallEfficiency} size="large" />
              <p className="mt-2 text-xs text-muted-foreground">Overall productivity score</p>
            </CardContent>
            
            {/* Bottom accent */}
            <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-primary via-accent to-primary opacity-60" />
          </Card>
        </div>
      </div>

      {/* Second Row: Performance Analytics + Weekly Study Hours - PROMINENT CHARTS */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Performance Analytics Card with Line + Bar Chart */}
        <Card className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/20">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-blue-500/10 blur-3xl" />
          
          <CardHeader className="relative flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-semibold text-foreground">
                Performance Analytics
              </CardTitle>
              <p className="text-3xl font-bold text-foreground mt-1">
                76<span className="text-lg font-normal text-muted-foreground">%</span>
              </p>
              <p className="text-xs text-muted-foreground">Overall Efficiency</p>
            </div>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">
              Last 7 days
            </span>
          </CardHeader>
          <CardContent className="relative pt-2">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={DRAFT_DATA.performanceData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="perfBarGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9}/>
                      <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.7}/>
                    </linearGradient>
                    <linearGradient id="perfLineGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#34d399" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                    opacity={0.15}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 10]}
                    width={25}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 100]}
                    tickFormatter={(value) => `${value}%`}
                    width={35}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                      color: "hsl(var(--foreground))",
                      boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
                      padding: "12px",
                    }}
                    labelStyle={{ color: "hsl(var(--foreground))", fontWeight: "bold", marginBottom: "8px" }}
                    formatter={(value: number, name: string) => [
                      name === "efficiency" ? `${value}%` : `${value} hrs`,
                      name === "efficiency" ? "Efficiency" : "Hours"
                    ]}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="hours"
                    fill="url(#perfBarGradient)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="efficiency"
                    stroke="url(#perfLineGradient)"
                    strokeWidth={3}
                    dot={{ fill: "#10b981", strokeWidth: 0, r: 4 }}
                    activeDot={{ r: 6, stroke: "#10b981", strokeWidth: 2, fill: "hsl(var(--card))" }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            
            {/* Legend */}
            <div className="flex items-center justify-center gap-6 mt-2">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-sm bg-blue-500" />
                <span className="text-xs text-muted-foreground">Hours</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-0.5 w-4 rounded bg-emerald-500" />
                <span className="text-xs text-muted-foreground">Efficiency %</span>
              </div>
            </div>
          </CardContent>
          
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-blue-500 via-emerald-500 to-blue-500 opacity-50" />
        </Card>

        {/* Weekly Study Hours Card with Bar Chart */}
        <Card className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/20">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-indigo-500/10 blur-3xl" />
          
          <CardHeader className="relative flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-semibold text-foreground">
                Weekly Study Hours
              </CardTitle>
              <p className="text-3xl font-bold text-foreground mt-1">
                30<span className="text-lg font-normal text-muted-foreground">hrs</span>
              </p>
              <p className="text-xs text-muted-foreground">Total this week</p>
            </div>
          </CardHeader>
          <CardContent className="relative pt-2">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={DRAFT_DATA.weeklyStudyHours}
                  margin={{ top: 10, right: 10, left: -10, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="studyBarGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={1}/>
                      <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.8}/>
                    </linearGradient>
                    <linearGradient id="studyBarGradientMax" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#60a5fa" stopOpacity={1}/>
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                    opacity={0.15}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 10]}
                    width={25}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                      color: "hsl(var(--foreground))",
                      boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
                      padding: "12px",
                    }}
                    labelStyle={{ color: "hsl(var(--foreground))", fontWeight: "bold" }}
                    formatter={(value: number) => [`${value} hrs`, "Study Hours"]}
                    cursor={{ fill: "hsl(var(--secondary))", opacity: 0.2 }}
                  />
                  <Bar
                    dataKey="hours"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={40}
                  >
                    {DRAFT_DATA.weeklyStudyHours.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.hours === Math.max(...DRAFT_DATA.weeklyStudyHours.map(d => d.hours)) 
                          ? "url(#studyBarGradientMax)" 
                          : "url(#studyBarGradient)"}
                        style={{
                          filter: entry.hours === Math.max(...DRAFT_DATA.weeklyStudyHours.map(d => d.hours)) 
                            ? "drop-shadow(0 4px 8px rgba(59, 130, 246, 0.4))" 
                            : undefined,
                        }}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
          
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-500 opacity-50" />
        </Card>
      </div>

      {/* Third Row: Time Distribution + Quick Actions */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Time Distribution Card */}
        <Card className="lg:col-span-2 group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/20">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blue-500/5 blur-3xl" />
          
          <CardHeader className="relative flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">Time Distribution</CardTitle>
            <TrendingUp className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="relative">
            <div className="grid gap-4 md:grid-cols-3">
              <TimeBlock
                label="Morning"
                time="6AM - 1PM"
                hours={3.5}
                color="from-amber-500 to-orange-500"
                percentage={35}
              />
              <TimeBlock
                label="Noon"
                time="1PM - 6PM"
                hours={4.0}
                color="from-blue-500 to-indigo-500"
                percentage={40}
              />
              <TimeBlock
                label="Night"
                time="6PM - 12AM"
                hours={2.5}
                color="from-indigo-500 to-purple-500"
                percentage={25}
              />
            </div>
          </CardContent>
          
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-amber-500 via-blue-500 to-purple-500 opacity-40" />
        </Card>

        {/* Quick Actions */}
        <Card className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/20">
          <div className="absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
          
          <CardHeader className="relative">
            <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="relative flex flex-col gap-3">
            <Link href="/focus">
              <Button className="w-full justify-start gap-3 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 transition-all duration-300 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30" size="lg">
                <Play className="h-5 w-5" />
                Start Focus Session
              </Button>
            </Link>
            <Link href="/tracker">
              <Button
                variant="secondary"
                className="w-full justify-start gap-3 transition-all duration-300 hover:shadow-md hover:bg-secondary/80"
                size="lg"
              >
                <Clock className="h-5 w-5" />
                Open Daily Tracker
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sessions */}
      <Card className="mt-8 group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/20">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/5 blur-3xl" />
        
        <CardHeader className="relative flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Recent Sessions Today
          </CardTitle>
          <Link href="/history" className="text-sm text-primary hover:underline">
            View All
          </Link>
        </CardHeader>
        <CardContent className="relative">
          {recentSessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="mb-4 rounded-full bg-gradient-to-br from-secondary to-secondary/50 p-4 shadow-lg shadow-secondary/20">
                <Clock className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-lg font-medium text-foreground">No sessions yet</p>
              <p className="text-sm text-muted-foreground">
                Start a focus session to begin tracking your productivity!
              </p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {recentSessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between rounded-xl bg-gradient-to-br from-secondary/60 to-secondary/30 p-4 transition-all duration-200 hover:from-secondary/80 hover:to-secondary/50 hover:shadow-lg border border-border/30"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {format(session.startTime, "h:mm a")} -{" "}
                      {session.endTime
                        ? format(session.endTime, "h:mm a")
                        : "In progress"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {session.duration} mins | Score: {session.focusScore}/5
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary">
                      {(session.weightedDuration / 60).toFixed(1)}h
                    </p>
                    <p className="text-xs text-muted-foreground">Effective</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        
        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 via-blue-500 to-primary opacity-40" />
      </Card>
    </AppLayout>
  )
}

// Stat Card Component with mini area chart
function StatCard({
  title,
  value,
  unit,
  subtitle,
  color,
  trendData,
}: {
  title: string
  value: number
  unit: string
  subtitle: string
  color: "blue" | "teal" | "indigo" | "green"
  trendData: number[]
}) {
  const colorMap = {
    blue: { gradient: "from-blue-500/20 to-blue-600/5", stroke: "#3b82f6", fill: "rgba(59, 130, 246, 0.3)" },
    teal: { gradient: "from-teal-500/20 to-teal-600/5", stroke: "#14b8a6", fill: "rgba(20, 184, 166, 0.3)" },
    indigo: { gradient: "from-indigo-500/20 to-indigo-600/5", stroke: "#6366f1", fill: "rgba(99, 102, 241, 0.3)" },
    green: { gradient: "from-emerald-500/20 to-emerald-600/5", stroke: "#10b981", fill: "rgba(16, 185, 129, 0.3)" },
  }
  
  const chartData = trendData.map((v, i) => ({ day: i, value: v }))

  return (
    <Card className="group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/20">
      {/* Decorative gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colorMap[color].gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      
      <CardHeader className="relative pb-1">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          <span className="text-xs text-muted-foreground/70">{subtitle}</span>
        </div>
      </CardHeader>
      <CardContent className="relative pt-0">
        <p className="text-3xl font-bold text-foreground">
          {value}
          <span className="text-base font-normal text-muted-foreground ml-1">{unit}</span>
        </p>
        
        {/* Mini Area Chart */}
        <div className="h-16 mt-2 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colorMap[color].stroke} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={colorMap[color].stroke} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke={colorMap[color].stroke}
                strokeWidth={2}
                fill={`url(#gradient-${color})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
      
      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 h-1 w-full opacity-60" style={{ background: `linear-gradient(to right, ${colorMap[color].stroke}, transparent)` }} />
    </Card>
  )
}

function TimeBlock({
  label,
  time,
  hours,
  color,
  percentage,
}: {
  label: string
  time: string
  hours: number
  color: string
  percentage: number
}) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-secondary/60 to-secondary/30 p-4 transition-all duration-300 hover:from-secondary/80 hover:to-secondary/50 border border-border/30 hover:shadow-lg group/block">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="font-semibold text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground">{time}</p>
        </div>
        <span className="text-2xl font-bold text-foreground">{hours}h</span>
      </div>
      <div className="h-2.5 rounded-full bg-background/50 overflow-hidden shadow-inner">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-500 shadow-lg`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      {/* Decorative glow */}
      <div className={`absolute -right-4 -bottom-4 h-16 w-16 rounded-full bg-gradient-to-r ${color} opacity-20 blur-2xl transition-opacity duration-300 group-hover/block:opacity-40`} />
    </div>
  )
}

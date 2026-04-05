"use client"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Cell } from "recharts"

interface MetricCardProps {
  title: string
  value: string | number
  unit?: string
  subtitle?: string
  trend?: number[]
  chartType?: "line" | "bar"
  className?: string
  variant?: "default" | "primary" | "success" | "warning"
  size?: "default" | "large"
}

export function MetricCard({
  title,
  value,
  unit,
  subtitle,
  trend,
  chartType = "line",
  className,
  variant = "default",
  size = "default",
}: MetricCardProps) {
  const getAccentColor = () => {
    switch (variant) {
      case "primary": return "from-blue-500 to-cyan-500"
      case "success": return "from-emerald-500 to-teal-500"
      case "warning": return "from-amber-500 to-orange-500"
      default: return "from-indigo-500 to-purple-500"
    }
  }

  const getChartColors = () => {
    switch (variant) {
      case "primary": return { stroke: "#3b82f6", fill: "#3b82f6", gradientId: "primaryGradient" }
      case "success": return { stroke: "#10b981", fill: "#10b981", gradientId: "successGradient" }
      case "warning": return { stroke: "#f59e0b", fill: "#f59e0b", gradientId: "warningGradient" }
      default: return { stroke: "#6366f1", fill: "#6366f1", gradientId: "defaultGradient" }
    }
  }

  const getGlowColor = () => {
    switch (variant) {
      case "primary": return "hover:shadow-blue-500/25"
      case "success": return "hover:shadow-emerald-500/25"
      case "warning": return "hover:shadow-amber-500/25"
      default: return "hover:shadow-indigo-500/25"
    }
  }

  const getDecoGlow = () => {
    switch (variant) {
      case "primary": return "bg-blue-500"
      case "success": return "bg-emerald-500"
      case "warning": return "bg-amber-500"
      default: return "bg-indigo-500"
    }
  }

  const chartData = trend?.map((value, index) => ({ value, index })) || []
  const colors = getChartColors()
  const maxValue = Math.max(...(trend || [1]))

  return (
    <Card
      className={cn(
        "group relative overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-2xl",
        getGlowColor(),
        size === "large" && "col-span-2",
        className
      )}
    >
      {/* Background decorative elements */}
      <div className={cn(
        "absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-10 blur-3xl transition-opacity duration-500 group-hover:opacity-20",
        getDecoGlow()
      )} />
      <div className={cn(
        "absolute -left-8 -bottom-8 h-32 w-32 rounded-full opacity-5 blur-2xl",
        getDecoGlow()
      )} />

      <CardContent className={cn("relative p-5", size === "large" && "p-6")}>
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            <div className="flex items-baseline gap-1.5">
              <span className={cn(
                "font-bold tracking-tight text-foreground",
                size === "large" ? "text-5xl" : "text-4xl"
              )}>
                {value}
              </span>
              {unit && (
                <span className={cn(
                  "font-semibold text-muted-foreground",
                  size === "large" ? "text-xl" : "text-lg"
                )}>
                  {unit}
                </span>
              )}
            </div>
          </div>
          {subtitle && (
            <span className="text-xs text-muted-foreground bg-secondary/80 px-2.5 py-1 rounded-full border border-border/50">
              {subtitle}
            </span>
          )}
        </div>

        {/* Chart Section */}
        {trend && trend.length > 0 && (
          <div className="h-20 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "bar" ? (
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`${colors.gradientId}Bar`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={colors.fill} stopOpacity={0.9} />
                      <stop offset="100%" stopColor={colors.fill} stopOpacity={0.4} />
                    </linearGradient>
                  </defs>
                  <Bar 
                    dataKey="value" 
                    radius={[4, 4, 0, 0]}
                    maxBarSize={24}
                  >
                    {chartData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`}
                        fill={`url(#${colors.gradientId}Bar)`}
                        className="transition-opacity duration-200"
                        opacity={entry.value === maxValue ? 1 : 0.6}
                      />
                    ))}
                  </Bar>
                </BarChart>
              ) : (
                <AreaChart data={chartData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id={colors.gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={colors.fill} stopOpacity={0.5} />
                      <stop offset="100%" stopColor={colors.fill} stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={colors.stroke}
                    strokeWidth={2.5}
                    fill={`url(#${colors.gradientId})`}
                    dot={{ r: 3, fill: colors.fill, strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: colors.fill, strokeWidth: 2, stroke: "#fff" }}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        )}

        {/* Day labels for charts */}
        {trend && trend.length === 7 && (
          <div className="flex justify-between mt-2 px-1">
            {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
              <span key={i} className="text-[10px] text-muted-foreground/70">{day}</span>
            ))}
          </div>
        )}
      </CardContent>

      {/* Bottom accent bar with gradient */}
      <div className={cn(
        "absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r opacity-70 transition-opacity duration-300 group-hover:opacity-100",
        getAccentColor()
      )} />
    </Card>
  )
}

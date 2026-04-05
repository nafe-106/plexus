"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface EfficiencyGaugeProps {
  value: number
  title?: string
  size?: "default" | "large"
}

export function EfficiencyGauge({ value, title = "Efficiency", size = "default" }: EfficiencyGaugeProps) {
  const normalizedValue = Math.min(100, Math.max(0, value))
  const angle = (normalizedValue / 100) * 180 - 90

  // Gradient colors
  const getGradientId = () => {
    if (normalizedValue >= 80) return "gaugeGreenGradient"
    if (normalizedValue >= 60) return "gaugeBlueGradient"
    if (normalizedValue >= 40) return "gaugeYellowGradient"
    return "gaugeRedGradient"
  }

  const getTextColor = () => {
    if (normalizedValue >= 80) return "text-emerald-400"
    if (normalizedValue >= 60) return "text-blue-400"
    if (normalizedValue >= 40) return "text-yellow-400"
    return "text-red-400"
  }

  const isLarge = size === "large"

  return (
    <Card className="group border-border/50 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:border-border hover:shadow-xl hover:shadow-primary/10">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center pb-6">
        <div className={isLarge ? "relative h-48 w-64" : "relative h-36 w-52"}>
          <svg
            className="h-full w-full drop-shadow-lg"
            viewBox="0 0 200 120"
            fill="none"
          >
            <defs>
              <linearGradient id="gaugeGreenGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
              <linearGradient id="gaugeBlueGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#60a5fa" />
              </linearGradient>
              <linearGradient id="gaugeYellowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#facc15" />
              </linearGradient>
              <linearGradient id="gaugeRedGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#f87171" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            
            {/* Background arc */}
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              stroke="currentColor"
              strokeWidth="14"
              strokeLinecap="round"
              className="text-secondary"
              fill="none"
            />
            
            {/* Colored arc with gradient */}
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              stroke={`url(#${getGradientId()})`}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={`${(normalizedValue / 100) * 251.2} 251.2`}
              fill="none"
              className="transition-all duration-700 ease-out"
              filter="url(#glow)"
            />
            
            {/* Tick marks */}
            {[0, 25, 50, 75, 100].map((tick) => {
              const tickAngle = ((tick / 100) * 180 - 90) * (Math.PI / 180)
              const innerRadius = 68
              const outerRadius = 78
              const x1 = 100 + innerRadius * Math.cos(tickAngle)
              const y1 = 100 + innerRadius * Math.sin(tickAngle)
              const x2 = 100 + outerRadius * Math.cos(tickAngle)
              const y2 = 100 + outerRadius * Math.sin(tickAngle)
              return (
                <line
                  key={tick}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-muted-foreground/30"
                />
              )
            })}

            {/* Needle */}
            <g transform={`rotate(${angle}, 100, 100)`} className="transition-transform duration-700 ease-out">
              <line
                x1="100"
                y1="100"
                x2="100"
                y2="30"
                stroke={`url(#${getGradientId()})`}
                strokeWidth="3"
                strokeLinecap="round"
                filter="url(#glow)"
              />
              <circle cx="100" cy="100" r="10" fill={`url(#${getGradientId()})`} className="drop-shadow-lg" />
              <circle cx="100" cy="100" r="5" fill="currentColor" className="text-card" />
            </g>
          </svg>
          
          {/* Labels */}
          <span className="absolute bottom-0 left-6 text-xs font-medium text-muted-foreground">
            0
          </span>
          <span className="absolute bottom-0 right-6 text-xs font-medium text-muted-foreground">
            100%
          </span>
        </div>
        
        <div className="mt-4 text-center">
          <span className={`${isLarge ? "text-5xl" : "text-4xl"} font-bold ${getTextColor()}`}>
            {normalizedValue.toFixed(0)}
          </span>
          <span className="ml-1 text-xl text-muted-foreground">%</span>
        </div>
      </CardContent>
    </Card>
  )
}

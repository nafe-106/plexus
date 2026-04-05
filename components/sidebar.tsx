"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Target,
  Clock,
  History,
  Settings,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const navItems = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/focus", icon: Target, label: "Focus" },
  { href: "/tracker", icon: Clock, label: "Tracker" },
  { href: "/history", icon: History, label: "History" },
  { href: "/settings", icon: Settings, label: "Settings" },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <TooltipProvider delayDuration={0}>
      <aside className="fixed left-0 top-0 z-40 h-screen w-20 border-r border-border/50 bg-sidebar/95 backdrop-blur-xl">
        <div className="flex h-full flex-col items-center">
          {/* Logo */}
          <div className="flex h-20 w-full items-center justify-center border-b border-border/50">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/25">
              <Zap className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex flex-1 flex-col items-center gap-2 py-6">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "group relative flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-200",
                        isActive
                          ? "bg-gradient-to-br from-primary/20 to-accent/20 text-primary shadow-lg shadow-primary/10"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground hover:shadow-md"
                      )}
                    >
                      {isActive && (
                        <div className="absolute left-0 h-8 w-1 rounded-r-full bg-primary" />
                      )}
                      <item.icon className={cn(
                        "h-5 w-5 transition-transform duration-200",
                        !isActive && "group-hover:scale-110"
                      )} />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right" sideOffset={12}>
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              )
            })}
          </nav>

          {/* User Avatar */}
          <div className="border-t border-border/50 p-4">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:scale-105">
                  U
                </div>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={12}>
                User Profile
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </aside>
    </TooltipProvider>
  )
}

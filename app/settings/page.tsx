"use client"

import { useState, useEffect } from "react"
import { AppLayout } from "@/components/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { getUser, updateUser, resetAllData, getDailyLogs, getSessions } from "@/lib/store"
import type { User } from "@/lib/types"
import { Save, Trash2, User as UserIcon, Database, Info } from "lucide-react"

export default function SettingsPage() {
  const [user, setUser] = useState<User>({ id: "1", name: "User" })
  const [name, setName] = useState("")
  const [saved, setSaved] = useState(false)
  const [stats, setStats] = useState({ days: 0, sessions: 0 })
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const currentUser = getUser()
    setUser(currentUser)
    setName(currentUser.name)
    setStats({
      days: getDailyLogs().length,
      sessions: getSessions().length,
    })
  }, [])

  const handleSave = () => {
    const updated = updateUser({ name })
    setUser(updated)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = () => {
    resetAllData()
    setUser({ id: "1", name: "User" })
    setName("User")
    setStats({ days: 0, sessions: 0 })
  }

  if (!mounted) {
    return (
      <AppLayout title="Settings">
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Settings">
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Profile Settings */}
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
                <UserIcon className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <CardTitle>Profile Settings</CardTitle>
                <CardDescription>Manage your personal information</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Display Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="userId">User ID</Label>
              <Input id="userId" value={user.id} disabled className="bg-secondary" />
              <p className="text-xs text-muted-foreground">
                This is your unique identifier and cannot be changed.
              </p>
            </div>
            <Button onClick={handleSave} className="gap-2">
              <Save className="h-4 w-4" />
              {saved ? "Saved!" : "Save Changes"}
            </Button>
          </CardContent>
        </Card>

        {/* Data Statistics */}
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                <Database className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <CardTitle>Data Statistics</CardTitle>
                <CardDescription>Overview of your tracked data</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-secondary p-4 text-center">
                <p className="text-2xl font-bold text-foreground">{stats.days}</p>
                <p className="text-sm text-muted-foreground">Days Tracked</p>
              </div>
              <div className="rounded-lg bg-secondary p-4 text-center">
                <p className="text-2xl font-bold text-foreground">{stats.sessions}</p>
                <p className="text-sm text-muted-foreground">Total Sessions</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* App Info */}
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                <Info className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <CardTitle>About Focus Analytics</CardTitle>
                <CardDescription>Productivity tracking system</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>
                Focus Analytics helps you track your productivity by measuring
                effective work hours, efficiency, and time distribution.
              </p>
              <div className="rounded-lg bg-secondary p-4">
                <p className="font-medium text-foreground mb-2">How it works:</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Working Hours = Total Hours - Sleep Hours</li>
                  <li>Effective Hours = Sum of weighted session durations</li>
                  <li>Lost Hours = Working Hours - Effective Hours</li>
                  <li>Efficiency = (Effective / Working) x 100%</li>
                </ul>
              </div>
              <div className="rounded-lg bg-secondary p-4">
                <p className="font-medium text-foreground mb-2">Focus Score Weights:</p>
                <div className="grid grid-cols-5 gap-2 text-center">
                  <div>
                    <p className="text-foreground font-medium">1</p>
                    <p className="text-xs">40%</p>
                  </div>
                  <div>
                    <p className="text-foreground font-medium">2</p>
                    <p className="text-xs">60%</p>
                  </div>
                  <div>
                    <p className="text-foreground font-medium">3</p>
                    <p className="text-xs">80%</p>
                  </div>
                  <div>
                    <p className="text-foreground font-medium">4</p>
                    <p className="text-xs">90%</p>
                  </div>
                  <div>
                    <p className="text-foreground font-medium">5</p>
                    <p className="text-xs">100%</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-destructive/50 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/20">
                <Trash2 className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <CardTitle className="text-destructive">Danger Zone</CardTitle>
                <CardDescription>Irreversible actions</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="gap-2">
                  <Trash2 className="h-4 w-4" />
                  Reset All Data
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete all
                    your data including daily logs, sessions, reflections, and
                    profile information.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleReset}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Yes, delete everything
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <p className="mt-3 text-sm text-muted-foreground">
              This will permanently delete all your data. This action cannot be
              undone.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}

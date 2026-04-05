"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Star } from "lucide-react"
import { FOCUS_SCORE_WEIGHTS } from "@/lib/types"

interface FocusScoreModalProps {
  open: boolean
  duration: number // in minutes
  onSubmit: (score: number) => void
  onCancel: () => void
}

const scoreLabels: Record<number, string> = {
  1: "Very Distracted",
  2: "Somewhat Distracted",
  3: "Moderate Focus",
  4: "Good Focus",
  5: "Deep Focus",
}

export function FocusScoreModal({
  open,
  duration,
  onSubmit,
  onCancel,
}: FocusScoreModalProps) {
  const [score, setScore] = useState(3)

  const weightedDuration = duration * (FOCUS_SCORE_WEIGHTS[score] || 0.5)

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rate Your Focus Session</DialogTitle>
          <DialogDescription>
            How focused were you during this {duration} minute session?
          </DialogDescription>
        </DialogHeader>

        <div className="py-6">
          {/* Score Selection */}
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                onClick={() => setScore(value)}
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-lg border-2 transition-all",
                  score >= value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-secondary text-muted-foreground hover:border-primary/50"
                )}
              >
                <Star
                  className={cn("h-6 w-6", score >= value && "fill-current")}
                />
              </button>
            ))}
          </div>

          <p className="mt-3 text-center text-sm font-medium text-foreground">
            {scoreLabels[score]}
          </p>

          {/* Calculation Preview */}
          <div className="mt-6 rounded-lg bg-secondary p-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Session Duration</p>
                <p className="text-lg font-semibold text-foreground">
                  {duration} mins
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Score Weight</p>
                <p className="text-lg font-semibold text-foreground">
                  {(FOCUS_SCORE_WEIGHTS[score] * 100).toFixed(0)}%
                </p>
              </div>
              <div className="col-span-2 border-t border-border pt-3">
                <p className="text-muted-foreground">Effective Hours</p>
                <p className="text-2xl font-bold text-primary">
                  {(weightedDuration / 60).toFixed(2)} hrs
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel Session
          </Button>
          <Button onClick={() => onSubmit(score)}>Save Session</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

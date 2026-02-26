"use client"

import { useRef, useCallback } from "react"
import { Target, X } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { GoalList } from "@/components/goal-list"
import { GoalInput } from "@/components/goal-input"
import { Progress } from "@/components/ui/progress"
import type { Goal, Task } from "@/lib/types"
import { TIMEFRAME_LABELS, TIMEFRAME_COLORS } from "@/lib/types"
import type { GoalProgress } from "@/hooks/use-goals"
import { cn } from "@/lib/utils"

export type AddGoalInput = {
  title: string
  description?: string
  timeframe: Goal["timeframe"]
  priority: Goal["priority"]
  category: Goal["category"]
  startDate?: string | null
  endDate?: string | null
  childTaskIds?: string[]
  childGoalIds?: string[]
}

interface GoalPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  goals: Goal[]
  tasks: Task[]
  getGoalProgress: (goalId: string) => GoalProgress
  onAddGoal: (input: AddGoalInput) => void
  onEditGoal: (goal: Goal) => void
  onDeleteGoal: (goalId: string) => void
  onToggleGoalStatus: (goalId: string) => void
  onUnlinkTask?: (goalId: string, taskId: string) => void
}

export function GoalPanel({
  open,
  onOpenChange,
  goals,
  tasks,
  getGoalProgress,
  onAddGoal,
  onEditGoal,
  onDeleteGoal,
  onToggleGoalStatus,
  onUnlinkTask,
}: GoalPanelProps) {
  const listRef = useRef<HTMLDivElement>(null)

  const scrollToGoal = useCallback((goalId: string) => {
    const el = document.getElementById(`goal-${goalId}`)
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [])

  const topLevelGoals = goals.filter(
    (g) => g.timeframe === "yearly" || g.timeframe === "monthly"
  )
  const totalProgress =
    topLevelGoals.length > 0
      ? Math.round(
          topLevelGoals.reduce((sum, g) => sum + getGoalProgress(g.id).percentage, 0) /
            topLevelGoals.length
        )
      : 0

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex h-full w-full flex-col sm:max-w-md p-0"
      >
        <SheetHeader className="shrink-0 border-b border-border px-4 py-4">
          <SheetTitle className="flex items-center gap-2">
            <Target className="size-5 text-primary" />
            Goal hierarchy
          </SheetTitle>
          <SheetDescription>
            Yearly → Monthly → Weekly → Daily. Completing sub-tasks progresses parent goals.
          </SheetDescription>
        </SheetHeader>

        {/* Single scrollable region: mouse wheel + visible scrollbar */}
        <div
          ref={listRef}
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4"
        >
          <div className="flex flex-col gap-4">
            {/* Overview */}
            <div className="rounded-xl border border-border bg-card p-4">
              <h4 className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Goals overview
              </h4>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {goals.length} goal{goals.length !== 1 ? "s" : ""}
                </span>
                <span className="font-medium text-primary">
                  {topLevelGoals.length > 0 ? `Avg ${totalProgress}%` : "—"}
                </span>
              </div>
              <Progress value={totalProgress} className="h-2" />
              <div className="mt-3 flex flex-wrap gap-2">
                {(["yearly", "monthly", "weekly", "daily"] as const).map((tf) => {
                  const count = goals.filter((g) => g.timeframe === tf).length
                  if (count === 0) return null
                  return (
                    <span
                      key={tf}
                      className={cn(
                        "rounded-md px-2 py-0.5 text-xs font-medium",
                        TIMEFRAME_COLORS[tf]
                      )}
                    >
                      {TIMEFRAME_LABELS[tf]}: {count}
                    </span>
                  )
                })}
              </div>
            </div>

            <GoalInput onAddGoal={onAddGoal} existingTaskIds={tasks.map((t) => t.id)} />

            <div>
              <h4 className="mb-2 text-xs font-semibold text-foreground">All goals</h4>
              <GoalList
                goals={goals}
                tasks={tasks}
                getGoalProgress={getGoalProgress}
                onEditGoal={onEditGoal}
                onDeleteGoal={onDeleteGoal}
                onToggleGoalStatus={onToggleGoalStatus}
                onUnlinkTask={onUnlinkTask}
                scrollToGoal={scrollToGoal}
              />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

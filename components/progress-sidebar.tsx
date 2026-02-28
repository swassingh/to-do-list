"use client"

import { TrendingUp, Calendar, Sparkles, Target } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import type { Task, Category, Goal } from "@/lib/types"
import { CATEGORY_LABELS, CATEGORY_COLORS, TIMEFRAME_LABELS, TIMEFRAME_COLORS } from "@/lib/types"
import type { GoalProgress } from "@/hooks/use-goals"
import { cn } from "@/lib/utils"

interface ProgressSidebarProps {
  tasks: Task[]
  goals?: Goal[]
  getGoalProgress?: (goalId: string) => GoalProgress
  onGoalsClick?: () => void
}

export function ProgressSidebar({
  tasks,
  goals = [],
  getGoalProgress = () => ({ completed: 0, total: 0, percentage: 0 }),
  onGoalsClick,
}: ProgressSidebarProps) {
  const totalTasks = tasks.length
  const completedTasks = tasks.filter((t) => t.completed).length
  const remainingTasks = totalTasks - completedTasks
  const highPriorityTasks = tasks.filter(
    (t) => (t.priority === "high" || t.priority === "urgent") && !t.completed
  ).length

  const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  // Group tasks by category
  const categoryGroups = tasks.reduce(
    (acc, task) => {
      acc[task.category] = (acc[task.category] || 0) + 1
      return acc
    },
    {} as Record<string, number>
  )

  const completedByCategory = tasks
    .filter((t) => t.completed)
    .reduce(
      (acc, task) => {
        acc[task.category] = (acc[task.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

  return (
    <div className="flex flex-col gap-4">
      {/* Today's Progress */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <TrendingUp className="size-4 text-primary" />
          {"Today's Progress"}
        </h3>
        <div className="mb-4">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Overall</span>
            <span className="text-xs font-medium text-primary">{percentage}%</span>
          </div>
          <Progress value={percentage} className="h-2" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-stat-green p-3 text-center">
            <p className="text-lg font-bold text-stat-green-text">{totalTasks}</p>
            <p className="text-xs text-stat-green-text/70">Total Tasks</p>
          </div>
          <div className="rounded-lg bg-stat-blue p-3 text-center">
            <p className="text-lg font-bold text-stat-blue-text">{completedTasks}</p>
            <p className="text-xs text-stat-blue-text/70">Completed</p>
          </div>
          <div className="rounded-lg bg-stat-yellow p-3 text-center">
            <p className="text-lg font-bold text-stat-yellow-text">{remainingTasks}</p>
            <p className="text-xs text-stat-yellow-text/70">Remaining</p>
          </div>
          <div className="rounded-lg bg-stat-purple p-3 text-center">
            <p className="text-lg font-bold text-stat-purple-text">{highPriorityTasks}</p>
            <p className="text-xs text-stat-purple-text/70">High Priority</p>
          </div>
        </div>
      </div>

      {/* Goals Overview */}
      {goals.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Target className="size-4 text-primary" />
            Goals overview
          </h3>
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">{goals.length} goals</span>
            {goals.length > 0 && (
              <span className="font-medium text-primary">
                {Math.round(
                  goals.reduce((s, g) => s + getGoalProgress(g.id).percentage, 0) /
                    goals.length
                )}
                % avg
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2">
            {goals
              .filter((g) => g.timeframe === "yearly" || g.timeframe === "monthly")
              .slice(0, 3)
              .map((goal) => {
                const prog = getGoalProgress(goal.id)
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={onGoalsClick}
                    className="flex flex-col gap-1 rounded-lg border border-border/50 bg-muted/30 p-2 text-left transition-colors hover:bg-muted/50"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 text-xs font-medium",
                          TIMEFRAME_COLORS[goal.timeframe]
                        )}
                      >
                        {TIMEFRAME_LABELS[goal.timeframe]}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {prog.percentage}%
                      </span>
                    </div>
                    <p className="truncate text-xs text-foreground">{goal.title}</p>
                    <Progress value={prog.percentage} className="h-1" />
                  </button>
                )
              })}
          </div>
          {onGoalsClick && (
            <button
              type="button"
              onClick={onGoalsClick}
              className="mt-3 w-full rounded-md border border-border py-2 text-center text-xs font-medium text-foreground hover:bg-muted"
            >
              Open goals
            </button>
          )}
        </div>
      )}

      {/* Categories */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Calendar className="size-4 text-primary" />
          Categories
        </h3>
        {totalTasks === 0 ? (
          <p className="text-center text-xs text-muted-foreground italic">No tasks yet</p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {(Object.entries(categoryGroups) as [string, number][]).map(
              ([cat, count]) => {
                const completed = completedByCategory[cat] || 0
                const catPct = Math.round((completed / count) * 100)
                return (
                  <div key={cat} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "rounded-md px-2 py-0.5 text-xs font-medium",
                          CATEGORY_COLORS[cat as Category]
                        )}
                      >
                        {CATEGORY_LABELS[cat as Category]}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {completed}/{count}
                      </span>
                    </div>
                    <Progress value={catPct} className="h-1.5" />
                  </div>
                )
              }
            )}
          </div>
        )}
      </div>

      {/* Quick Tips */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Sparkles className="size-4 text-stat-yellow-text" />
          Quick Tips
        </h3>
        <ul className="flex flex-col gap-2 text-xs text-primary">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
            Drag tasks to reorder them
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
            Double-click to edit a task
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
            {"Use Ctrl+M to quickly add tasks"}
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
            {"Hover to see edit & delete buttons"}
          </li>
        </ul>
      </div>
    </div>
  )
}

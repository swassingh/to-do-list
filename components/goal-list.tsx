"use client"

import { useMemo, useCallback } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GoalCard } from "@/components/goal-card"
import type { Goal, Task } from "@/lib/types"
import type { Timeframe } from "@/lib/types"
import type { GoalProgress } from "@/hooks/use-goals"
import { TIMEFRAME_LABELS } from "@/lib/types"

type TimeframeFilter = Timeframe | "all"

interface GoalListProps {
  goals: Goal[]
  tasks: Task[]
  getGoalProgress: (goalId: string) => GoalProgress
  onEditGoal: (goal: Goal) => void
  onDeleteGoal: (goalId: string) => void
  onToggleGoalStatus: (goalId: string) => void
  onUnlinkTask?: (goalId: string, taskId: string) => void
  scrollToGoal?: (goalId: string) => void
}

export function GoalList({
  goals,
  tasks,
  getGoalProgress,
  onEditGoal,
  onDeleteGoal,
  onToggleGoalStatus,
  onUnlinkTask,
  scrollToGoal,
}: GoalListProps) {
  const goalsByTimeframe = useMemo(() => {
    const map: Record<TimeframeFilter, Goal[]> = {
      all: goals,
      daily: goals.filter((g) => g.timeframe === "daily"),
      weekly: goals.filter((g) => g.timeframe === "weekly"),
      monthly: goals.filter((g) => g.timeframe === "monthly"),
      yearly: goals.filter((g) => g.timeframe === "yearly"),
    }
    return map
  }, [goals])

  const getChildTasks = useCallback(
    (goal: Goal): Task[] => {
      return goal.childTaskIds
        .map((id) => tasks.find((t) => t.id === id))
        .filter((t): t is Task => t != null)
    },
    [tasks]
  )

  const tabs: { value: TimeframeFilter; label: string; count: number }[] = [
    { value: "all", label: "All", count: goals.length },
    { value: "daily", label: TIMEFRAME_LABELS.daily, count: goalsByTimeframe.daily.length },
    { value: "weekly", label: TIMEFRAME_LABELS.weekly, count: goalsByTimeframe.weekly.length },
    { value: "monthly", label: TIMEFRAME_LABELS.monthly, count: goalsByTimeframe.monthly.length },
    { value: "yearly", label: TIMEFRAME_LABELS.yearly, count: goalsByTimeframe.yearly.length },
  ]

  return (
    <Tabs defaultValue="all" className="w-full">
      <TabsList className="mb-4 flex w-full flex-wrap gap-1">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="text-xs">
            {tab.label} ({tab.count})
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="mt-0">
          <div className="flex flex-col gap-3">
            {goalsByTimeframe[tab.value].length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No {tab.value === "all" ? "" : tab.value + " "}goals yet.
              </p>
            ) : (
              goalsByTimeframe[tab.value].map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  progress={getGoalProgress(goal.id)}
                  childTasks={getChildTasks(goal)}
                  onEdit={onEditGoal}
                  onDelete={onDeleteGoal}
                  onToggleStatus={onToggleGoalStatus}
                  onUnlinkTask={onUnlinkTask}
                  scrollToGoal={scrollToGoal}
                />
              ))
            )}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  )
}

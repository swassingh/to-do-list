"use client"

import { useCallback, useSyncExternalStore } from "react"
import type { Goal, Task, Priority, Category } from "@/lib/types"
import { parseGoalsFromStorage } from "@/lib/schemas"

const STORAGE_KEY = "daily-todo-goals"

let goals: Goal[] = []
let goalsInitialized = false
const listeners = new Set<() => void>()

function loadFromStorage(): Goal[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return parseGoalsFromStorage(raw) as Goal[]
  } catch {
    return []
  }
}

function saveToStorage(next: Goal[]) {
  goals = next
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore
    }
  }
  listeners.forEach((l) => l())
}

function emitChange() {
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot(): Goal[] {
  if (typeof window !== "undefined" && !goalsInitialized) {
    goalsInitialized = true
    goals = loadFromStorage()
  }
  return goals
}

const EMPTY_GOALS: Goal[] = []
function getServerSnapshot() {
  return EMPTY_GOALS
}

export interface GoalProgress {
  completed: number
  total: number
  percentage: number
}

/**
 * Recursively compute progress for a goal: completed children / total children.
 * Counts child tasks (completed = task.completed) and aggregates sub-goal progress.
 */
function computeGoalProgress(
  goalId: string,
  allGoals: Goal[],
  tasks: Task[]
): GoalProgress {
  const goal = allGoals.find((g) => g.id === goalId)
  if (!goal) return { completed: 0, total: 0, percentage: 0 }

  let completed = 0
  let total = 0

  for (const taskId of goal.childTaskIds) {
    const task = tasks.find((t) => t.id === taskId)
    if (task) {
      total += 1
      if (task.completed) completed += 1
    }
  }

  for (const childGoalId of goal.childGoalIds) {
    const childProgress = computeGoalProgress(childGoalId, allGoals, tasks)
    total += childProgress.total
    completed += childProgress.completed
  }

  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0
  return { completed, total, percentage }
}

export function useGoals(tasks: Task[] = []) {
  const currentGoals = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const addGoal = useCallback(
    (input: {
      title: string
      description?: string
      timeframe: Goal["timeframe"]
      priority: Priority
      category: Category
      startDate?: string | null
      endDate?: string | null
      childTaskIds?: string[]
      childGoalIds?: string[]
    }) => {
      const g: Goal = {
        id: crypto.randomUUID(),
        title: input.title,
        description: input.description ?? "",
        timeframe: input.timeframe,
        priority: input.priority,
        category: input.category,
        status: "active",
        createdAt: Date.now(),
        startDate: input.startDate ?? null,
        endDate: input.endDate ?? null,
        childTaskIds: input.childTaskIds ?? [],
        childGoalIds: input.childGoalIds ?? [],
      }
      const next = [...getSnapshot(), g]
      saveToStorage(next)
      emitChange()
    },
    []
  )

  const updateGoal = useCallback((id: string, updates: Partial<Omit<Goal, "id" | "createdAt">>) => {
    const next = getSnapshot().map((g) => (g.id === id ? { ...g, ...updates } : g))
    saveToStorage(next)
    emitChange()
  }, [])

  const deleteGoal = useCallback((id: string) => {
    const next = getSnapshot().filter((g) => g.id !== id)
    saveToStorage(next)
    emitChange()
  }, [])

  const toggleGoalStatus = useCallback((id: string) => {
    const next = getSnapshot().map((g) =>
      g.id === id
        ? { ...g, status: (g.status === "completed" ? "active" : "completed") as Goal["status"] }
        : g
    )
    saveToStorage(next)
    emitChange()
  }, [])

  const getGoalProgress = useCallback(
    (goalId: string): GoalProgress => {
      return computeGoalProgress(goalId, getSnapshot(), tasks)
    },
    [tasks]
  )

  const linkTaskToGoal = useCallback((goalId: string, taskId: string) => {
    const next = getSnapshot().map((g) => {
      if (g.id !== goalId) return g
      if (g.childTaskIds.includes(taskId)) return g
      return { ...g, childTaskIds: [...g.childTaskIds, taskId] }
    })
    saveToStorage(next)
    emitChange()
  }, [])

  const unlinkTaskFromGoal = useCallback((goalId: string, taskId: string) => {
    const next = getSnapshot().map((g) =>
      g.id === goalId
        ? { ...g, childTaskIds: g.childTaskIds.filter((id) => id !== taskId) }
        : g
    )
    saveToStorage(next)
    emitChange()
  }, [])

  return {
    goals: currentGoals,
    addGoal,
    updateGoal,
    deleteGoal,
    toggleGoalStatus,
    getGoalProgress,
    linkTaskToGoal,
    unlinkTaskFromGoal,
  }
}

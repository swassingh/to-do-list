export type Priority = "low" | "medium" | "high" | "urgent"
export type Category = "work" | "personal" | "health" | "learning" | "errands" | "other"
export type Timeframe = "daily" | "weekly" | "monthly" | "yearly"
export type GoalStatus = "active" | "completed" | "cancelled"

export interface Task {
  id: string
  title: string
  priority: Priority
  category: Category
  dueTime: string | null
  completed: boolean
  createdAt: number
  order: number
  /** Optional link to a parent goal */
  parentGoalId?: string
  /** Timeframe for the task (defaults to "daily" for existing tasks) */
  timeframe?: Timeframe
}

export interface Goal {
  id: string
  title: string
  description: string
  timeframe: Timeframe
  priority: Priority
  category: Category
  status: GoalStatus
  createdAt: number
  startDate: string | null
  endDate: string | null
  /** Links to daily Task IDs */
  childTaskIds: string[]
  /** Links to sub-goal IDs for nesting (e.g. yearly > monthly) */
  childGoalIds: string[]
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
}

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: "text-stat-green-text bg-stat-green",
  medium: "text-stat-yellow-text bg-stat-yellow",
  high: "text-stat-purple-text bg-stat-purple",
  urgent: "text-destructive bg-destructive/10",
}

export const CATEGORY_LABELS: Record<Category, string> = {
  work: "Work",
  personal: "Personal",
  health: "Health",
  learning: "Learning",
  errands: "Errands",
  other: "Other",
}

export const CATEGORY_COLORS: Record<Category, string> = {
  work: "text-stat-blue-text bg-stat-blue",
  personal: "text-stat-purple-text bg-stat-purple",
  health: "text-stat-green-text bg-stat-green",
  learning: "text-stat-yellow-text bg-stat-yellow",
  errands: "text-foreground bg-muted",
  other: "text-muted-foreground bg-muted",
}

export const TIMEFRAME_LABELS: Record<Timeframe, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
}

/** Timeframe badge colors: Daily=blue, Weekly=green, Monthly=orange, Yearly=purple */
export const TIMEFRAME_COLORS: Record<Timeframe, string> = {
  daily: "text-blue-700 dark:text-blue-300 bg-blue-500/20",
  weekly: "text-green-700 dark:text-green-300 bg-green-500/20",
  monthly: "text-orange-700 dark:text-orange-300 bg-orange-500/20",
  yearly: "text-purple-700 dark:text-purple-300 bg-purple-500/20",
}

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  active: "Active",
  completed: "Completed",
  cancelled: "Cancelled",
}

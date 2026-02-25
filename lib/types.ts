export type Priority = "low" | "medium" | "high" | "urgent"
export type Category = "work" | "personal" | "health" | "learning" | "errands" | "other"

export interface Task {
  id: string
  title: string
  priority: Priority
  category: Category
  dueTime: string | null
  completed: boolean
  createdAt: number
  order: number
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

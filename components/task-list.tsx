"use client"

import { useState, useCallback, useRef } from "react"
import { Filter, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TaskItem } from "@/components/task-item"
import type { Task, Category, Goal } from "@/lib/types"
import { CATEGORY_LABELS } from "@/lib/types"
import { cn } from "@/lib/utils"

type FilterMode = "all" | "active" | "completed"

interface TaskListProps {
  tasks: Task[]
  goals?: Goal[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, updates: Partial<Omit<Task, "id" | "createdAt">>) => void
  onReorder: (tasks: Task[]) => void
  onGoalClick?: (goalId: string) => void
}

export function TaskList({
  tasks,
  goals = [],
  onToggle,
  onDelete,
  onUpdate,
  onReorder,
  onGoalClick,
}: TaskListProps) {
  const [filter, setFilter] = useState<FilterMode>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const dragItem = useRef<Task | null>(null)

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active" && task.completed) return false
    if (filter === "completed" && !task.completed) return false
    if (categoryFilter !== "all" && task.category !== categoryFilter) return false
    return true
  })

  const allCount = tasks.length
  const activeCount = tasks.filter((t) => !t.completed).length
  const completedCount = tasks.filter((t) => t.completed).length

  const handleDragStart = useCallback((_e: React.DragEvent, task: Task) => {
    dragItem.current = task
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const handleDrop = useCallback(
    (_e: React.DragEvent, dropTarget: Task) => {
      if (!dragItem.current || dragItem.current.id === dropTarget.id) return

      const newTasks = [...tasks]
      const dragIndex = newTasks.findIndex((t) => t.id === dragItem.current!.id)
      const dropIndex = newTasks.findIndex((t) => t.id === dropTarget.id)

      const [removed] = newTasks.splice(dragIndex, 1)
      newTasks.splice(dropIndex, 0, removed)

      const reordered = newTasks.map((t, i) => ({ ...t, order: i }))
      onReorder(reordered)
      dragItem.current = null
    },
    [tasks, onReorder]
  )

  const filters: { key: FilterMode; label: string; count: number }[] = [
    { key: "all", label: "All", count: allCount },
    { key: "active", label: "Active", count: activeCount },
    { key: "completed", label: "Completed", count: completedCount },
  ]

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Filter className="size-4 text-muted-foreground" />
        {filters.map((f) => (
          <Button
            key={f.key}
            variant={filter === f.key ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(f.key)}
            className={cn("text-xs", filter === f.key && "shadow-sm")}
          >
            {f.label} ({f.count})
          </Button>
        ))}
        <div className="flex-1" />
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-auto text-xs">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {(Object.entries(CATEGORY_LABELS) as [Category, string][]).map(
              ([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 rounded-full bg-muted p-4">
            <CheckCircle2 className="size-8 text-muted-foreground/40" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">No tasks yet!</p>
          <p className="text-xs text-muted-foreground/70">
            Add your first task to get started
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              goal={task.parentGoalId ? goals.find((g) => g.id === task.parentGoalId) : undefined}
              onToggle={onToggle}
              onDelete={onDelete}
              onUpdate={onUpdate}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onGoalClick={onGoalClick}
            />
          ))}
        </div>
      )}
    </div>
  )
}

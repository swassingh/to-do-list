"use client"

import { useState, useRef, useEffect } from "react"
import { Plus, Star, Clock, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Priority, Category, Goal, Task } from "@/lib/types"
import { PRIORITY_LABELS, CATEGORY_LABELS, TIMEFRAME_LABELS } from "@/lib/types"
import { cn } from "@/lib/utils"

interface TaskInputProps {
  onAddTask: (
    title: string,
    priority: Priority,
    category: Category,
    dueTime: string | null,
    options?: { parentGoalId?: string; timeframe?: "daily" | "weekly" | "monthly" | "yearly" }
  ) => Promise<Task>
  goals?: Goal[]
  onLinkTaskToGoal?: (goalId: string, taskId: string) => void
}

export function TaskInput({
  onAddTask,
  goals = [],
  onLinkTaskToGoal,
}: TaskInputProps) {
  const [title, setTitle] = useState("")
  const [priority, setPriority] = useState<Priority>("medium")
  const [category, setCategory] = useState<Category>("work")
  const [dueTime, setDueTime] = useState("")
  const [parentGoalId, setParentGoalId] = useState<string>("none")
  const inputRef = useRef<HTMLInputElement>(null)

  const selectedGoal = parentGoalId === "none" ? null : goals.find((g) => g.id === parentGoalId)
  const categoryLockedToGoal = selectedGoal != null

  useEffect(() => {
    if (selectedGoal) {
      setCategory(selectedGoal.category)
    }
  }, [parentGoalId, selectedGoal?.id])

  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "m") {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener("keydown", handleKeydown)
    return () => window.removeEventListener("keydown", handleKeydown)
  }, [])

  const handleSubmit = async () => {
    if (!title.trim()) return
    const goalId = parentGoalId === "none" ? undefined : parentGoalId
    try {
      const newTask = await onAddTask(title.trim(), priority, category, dueTime || null, {
        parentGoalId: goalId,
        timeframe: goalId ? "daily" : undefined,
      })
      if (goalId && onLinkTaskToGoal) {
        onLinkTaskToGoal(goalId, newTask.id)
      }
    } finally {
      setTitle("")
      setDueTime("")
      setParentGoalId("none")
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <Input
        ref={inputRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="What do you need to do today?"
        className="mb-4 border-0 border-b border-border bg-transparent px-0 text-sm shadow-none ring-0 focus-visible:ring-0 rounded-none"
      />
      <div className="flex flex-wrap items-center gap-3">
        <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
          <SelectTrigger className="w-auto gap-2 text-sm">
            <Star className="size-3.5 text-stat-yellow-text" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(PRIORITY_LABELS) as [Priority, string][]).map(
              ([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>

        <Select
          value={category}
          onValueChange={(v) => setCategory(v as Category)}
          disabled={categoryLockedToGoal}
        >
          <SelectTrigger
            className={cn(
              "w-auto gap-2 text-sm",
              categoryLockedToGoal && "opacity-90 cursor-not-allowed"
            )}
            title={categoryLockedToGoal ? "Category is locked to the selected goal" : undefined}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(CATEGORY_LABELS) as [Category, string][]).map(
              ([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>

        <div className="relative flex items-center">
          <Clock className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
          <Input
            type="time"
            value={dueTime}
            onChange={(e) => setDueTime(e.target.value)}
            className="h-9 w-[130px] pl-8 text-sm"
          />
        </div>

        {goals.length > 0 && (
          <Select
            value={parentGoalId}
            onValueChange={setParentGoalId}
          >
            <SelectTrigger className="w-auto gap-2 text-sm min-w-[120px]">
              <Target className="size-3.5 text-primary" />
              <SelectValue placeholder="Link to Goal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No goal</SelectItem>
              {goals.map((g) => (
                <SelectItem key={g.id} value={g.id}>
                  {g.title} ({TIMEFRAME_LABELS[g.timeframe]})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <div className="flex-1" />

        <Button onClick={handleSubmit} disabled={!title.trim()} size="sm" className="gap-1.5">
          <Plus className="size-4" />
          Add Task
        </Button>
      </div>
    </div>
  )
}

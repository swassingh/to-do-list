"use client"

import { useState } from "react"
import { GripVertical, Pencil, Trash2, Clock, Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import type { Task, Goal } from "@/lib/types"
import { PRIORITY_LABELS, PRIORITY_COLORS, CATEGORY_LABELS, CATEGORY_COLORS, TIMEFRAME_COLORS } from "@/lib/types"
import { cn } from "@/lib/utils"

interface TaskItemProps {
  task: Task
  goal?: Goal | null
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, updates: Partial<Omit<Task, "id" | "createdAt">>) => void
  onDragStart: (e: React.DragEvent, task: Task) => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent, task: Task) => void
  onGoalClick?: (goalId: string) => void
}

export function TaskItem({
  task,
  goal,
  onToggle,
  onDelete,
  onUpdate,
  onDragStart,
  onDragOver,
  onDrop,
  onGoalClick,
}: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)
  const [hovered, setHovered] = useState(false)

  const handleSave = () => {
    if (editTitle.trim()) {
      onUpdate(task.id, { title: editTitle.trim() })
    }
    setEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave()
    if (e.key === "Escape") {
      setEditTitle(task.title)
      setEditing(false)
    }
  }

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, task)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onDoubleClick={() => {
        if (!editing) {
          setEditTitle(task.title)
          setEditing(true)
        }
      }}
      className={cn(
        "group flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-3 transition-all",
        "hover:border-primary/20 hover:shadow-sm",
        task.completed && "opacity-60"
      )}
    >
      <GripVertical
        className={cn(
          "size-4 shrink-0 cursor-grab text-muted-foreground/50 transition-opacity",
          hovered ? "opacity-100" : "opacity-0"
        )}
      />

      <Checkbox
        checked={task.completed}
        onCheckedChange={() => onToggle(task.id)}
        className="shrink-0"
      />

      {editing ? (
        <div className="flex flex-1 items-center gap-2">
          <Input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            className="h-7 text-sm"
          />
          <Button variant="ghost" size="icon" className="size-7" onClick={handleSave}>
            <Check className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => {
              setEditTitle(task.title)
              setEditing(false)
            }}
          >
            <X className="size-3.5" />
          </Button>
        </div>
      ) : (
        <div className="flex flex-1 items-center gap-2 overflow-hidden">
          <span
            className={cn(
              "truncate text-sm text-foreground",
              task.completed && "line-through text-muted-foreground"
            )}
          >
            {task.title}
          </span>
        </div>
      )}

      <div className="flex shrink-0 items-center gap-2">
        {goal && (
          <button
            type="button"
            onClick={() => onGoalClick?.(goal.id)}
            className={cn(
              "rounded-md px-2 py-0.5 text-xs font-medium transition-opacity hover:opacity-80",
              TIMEFRAME_COLORS[goal.timeframe]
            )}
            title={`Goal: ${goal.title}`}
          >
            {goal.title.length > 12 ? goal.title.slice(0, 10) + "…" : goal.title}
          </button>
        )}
        <span
          className={cn(
            "rounded-md px-2 py-0.5 text-xs font-medium",
            PRIORITY_COLORS[task.priority]
          )}
        >
          {PRIORITY_LABELS[task.priority]}
        </span>
        <span
          className={cn(
            "rounded-md px-2 py-0.5 text-xs font-medium",
            CATEGORY_COLORS[task.category]
          )}
        >
          {CATEGORY_LABELS[task.category]}
        </span>
        {task.dueTime && (
          <span className="flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            <Clock className="size-3" />
            {task.dueTime}
          </span>
        )}
      </div>

      <div
        className={cn(
          "flex shrink-0 items-center gap-1 transition-opacity",
          hovered ? "opacity-100" : "opacity-0"
        )}
      >
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          onClick={() => {
            setEditTitle(task.title)
            setEditing(true)
          }}
        >
          <Pencil className="size-3.5" />
          <span className="sr-only">Edit task</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-7 text-destructive hover:text-destructive"
          onClick={() => onDelete(task.id)}
        >
          <Trash2 className="size-3.5" />
          <span className="sr-only">Delete task</span>
        </Button>
      </div>
    </div>
  )
}

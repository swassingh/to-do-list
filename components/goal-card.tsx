"use client"

import { useState } from "react"
import {
  ChevronDown,
  ChevronRight,
  Pencil,
  Trash2,
  Link2,
  Unlink,
  MoreHorizontal,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import type { Goal, Task } from "@/lib/types"
import { TIMEFRAME_LABELS, TIMEFRAME_COLORS, PRIORITY_LABELS, CATEGORY_LABELS } from "@/lib/types"
import type { GoalProgress } from "@/hooks/use-goals"
import { cn } from "@/lib/utils"

interface GoalCardProps {
  goal: Goal
  progress: GoalProgress
  childTasks: Task[]
  onEdit: (goal: Goal) => void
  onDelete: (goalId: string) => void
  onToggleStatus: (goalId: string) => void
  onUnlinkTask?: (goalId: string, taskId: string) => void
  scrollToGoal?: (goalId: string) => void
}

export function GoalCard({
  goal,
  progress,
  childTasks,
  onEdit,
  onDelete,
  onToggleStatus,
  onUnlinkTask,
  scrollToGoal,
}: GoalCardProps) {
  const [open, setOpen] = useState(false)
  const childCount = goal.childTaskIds.length + goal.childGoalIds.length

  return (
    <div
      id={`goal-${goal.id}`}
      className="rounded-lg border border-border bg-card overflow-hidden transition-shadow hover:shadow-sm"
    >
      <div className="flex items-start gap-3 p-4">
        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleTrigger asChild>
            <button
              className="mt-0.5 shrink-0 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label={open ? "Collapse" : "Expand"}
            >
              {childCount > 0 ? (
                open ? (
                  <ChevronDown className="size-4" />
                ) : (
                  <ChevronRight className="size-4" />
                )
              ) : (
                <span className="inline-block w-4" />
              )}
            </button>
          </CollapsibleTrigger>
        </Collapsible>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "rounded-md px-2 py-0.5 text-xs font-medium",
                TIMEFRAME_COLORS[goal.timeframe]
              )}
            >
              {TIMEFRAME_LABELS[goal.timeframe]}
            </span>
            <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {PRIORITY_LABELS[goal.priority]} · {CATEGORY_LABELS[goal.category]}
            </span>
            {childCount > 0 && (
              <span className="text-xs text-muted-foreground">
                {childCount} child{childCount !== 1 ? "ren" : ""}
              </span>
            )}
          </div>
          <h3
            className={cn(
              "mt-1 font-medium text-foreground",
              goal.status === "completed" && "line-through text-muted-foreground"
            )}
          >
            {goal.title}
          </h3>
          {goal.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {goal.description}
            </p>
          )}
          <div className="mt-2">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium text-primary">
                {progress.total > 0
                  ? `${progress.completed}/${progress.total} (${progress.percentage}%)`
                  : "—"}
              </span>
            </div>
            <Progress value={progress.percentage} className="h-1.5" />
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8 shrink-0">
              <MoreHorizontal className="size-4" />
              <span className="sr-only">Actions</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(goal)}>
              <Pencil className="mr-2 size-3.5" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onToggleStatus(goal.id)}>
              {goal.status === "completed" ? "Mark active" : "Mark completed"}
            </DropdownMenuItem>
            {onUnlinkTask && (
              <DropdownMenuItem disabled>
                <Unlink className="mr-2 size-3.5" />
                Unlink tasks (use task badge)
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => onDelete(goal.id)}
            >
              <Trash2 className="mr-2 size-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleContent>
          {childTasks.length > 0 && (
            <div className="border-t border-border bg-muted/30 px-4 py-3 pl-11">
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Linked tasks
              </p>
              <ul className="flex flex-col gap-1.5">
                {childTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-2 rounded-md bg-background px-2 py-1.5 text-sm"
                  >
                    <span
                      className={cn(
                        "truncate",
                        task.completed && "line-through text-muted-foreground"
                      )}
                    >
                      {task.title}
                    </span>
                    <div className="flex items-center gap-1">
                      {scrollToGoal && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-6"
                          onClick={() => scrollToGoal(goal.id)}
                          aria-label="Scroll to goal"
                        >
                          <Link2 className="size-3" />
                        </Button>
                      )}
                      {onUnlinkTask && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-6 text-muted-foreground hover:text-destructive"
                          onClick={() => onUnlinkTask(goal.id, task.id)}
                          aria-label="Unlink task"
                        >
                          <Unlink className="size-3" />
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {childTasks.length === 0 && childCount === 0 && open && (
            <div className="border-t border-border bg-muted/30 px-4 py-3 pl-11 text-xs text-muted-foreground">
              No linked tasks. Add tasks with “Link to Goal” or link existing tasks from the goal edit.
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}

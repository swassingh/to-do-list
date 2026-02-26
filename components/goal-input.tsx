"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Goal, Priority, Category } from "@/lib/types"
import { PRIORITY_LABELS, CATEGORY_LABELS, TIMEFRAME_LABELS } from "@/lib/types"
import type { Timeframe } from "@/lib/types"

interface GoalInputProps {
  onAddGoal: (input: {
    title: string
    description?: string
    timeframe: Goal["timeframe"]
    priority: Priority
    category: Category
    startDate?: string | null
    endDate?: string | null
    childTaskIds?: string[]
    childGoalIds?: string[]
  }) => void
  existingTaskIds?: string[]
}

export function GoalInput({
  onAddGoal,
  existingTaskIds = [],
}: GoalInputProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [timeframe, setTimeframe] = useState<Timeframe>("weekly")
  const [priority, setPriority] = useState<Priority>("medium")
  const [category, setCategory] = useState<Category>("work")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const handleSubmit = () => {
    if (!title.trim()) return
    onAddGoal({
      title: title.trim(),
      description: description.trim() || undefined,
      timeframe,
      priority,
      category,
      startDate: startDate || null,
      endDate: endDate || null,
    })
    setTitle("")
    setDescription("")
    setStartDate("")
    setEndDate("")
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="mb-4 text-sm font-semibold text-foreground">New goal</h3>
      <div className="flex flex-col gap-4">
        <div>
          <Label htmlFor="goal-title" className="text-xs">
            Title
          </Label>
          <Input
            id="goal-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Ship Q1 launch"
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="goal-desc" className="text-xs">
            Description (optional)
          </Label>
          <Textarea
            id="goal-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does success look like?"
            className="mt-1 min-h-[60px] resize-none"
            rows={2}
          />
        </div>
        <div className="flex flex-wrap gap-4">
          <div>
            <Label className="text-xs">Timeframe</Label>
            <Select
              value={timeframe}
              onValueChange={(v) => setTimeframe(v as Timeframe)}
            >
              <SelectTrigger className="mt-1 w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(TIMEFRAME_LABELS) as [Timeframe, string][]).map(
                  ([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Priority</Label>
            <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
              <SelectTrigger className="mt-1 w-[120px]">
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
          </div>
          <div>
            <Label className="text-xs">Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
              <SelectTrigger className="mt-1 w-[120px]">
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
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <div>
            <Label htmlFor="goal-start" className="text-xs">
              Start date
            </Label>
            <Input
              id="goal-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 w-[140px]"
            />
          </div>
          <div>
            <Label htmlFor="goal-end" className="text-xs">
              End date
            </Label>
            <Input
              id="goal-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 w-[140px]"
            />
          </div>
        </div>
        {existingTaskIds.length > 0 && (
          <div>
            <Label className="text-xs">Attach tasks (optional)</Label>
            <p className="mt-1 text-xs text-muted-foreground">
              Link existing tasks by ID after creating the goal, or use “Link to Goal” when adding a task.
            </p>
          </div>
        )}
        <Button
          onClick={handleSubmit}
          disabled={!title.trim()}
          size="sm"
          className="gap-1.5"
        >
          <Plus className="size-4" />
          Add goal
        </Button>
      </div>
    </div>
  )
}

"use client"

import { useState, useRef, useEffect } from "react"
import { Plus, Star, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Priority, Category } from "@/lib/types"
import { PRIORITY_LABELS, CATEGORY_LABELS } from "@/lib/types"

interface TaskInputProps {
  onAddTask: (
    title: string,
    priority: Priority,
    category: Category,
    dueTime: string | null
  ) => void
}

export function TaskInput({ onAddTask }: TaskInputProps) {
  const [title, setTitle] = useState("")
  const [priority, setPriority] = useState<Priority>("medium")
  const [category, setCategory] = useState<Category>("work")
  const [dueTime, setDueTime] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "n") {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener("keydown", handleKeydown)
    return () => window.removeEventListener("keydown", handleKeydown)
  }, [])

  const handleSubmit = () => {
    if (!title.trim()) return
    onAddTask(title.trim(), priority, category, dueTime || null)
    setTitle("")
    setDueTime("")
    inputRef.current?.focus()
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

        <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
          <SelectTrigger className="w-auto gap-2 text-sm">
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

        <div className="flex-1" />

        <Button onClick={handleSubmit} disabled={!title.trim()} size="sm" className="gap-1.5">
          <Plus className="size-4" />
          Add Task
        </Button>
      </div>
    </div>
  )
}

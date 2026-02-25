"use client"

import { useCallback, useSyncExternalStore } from "react"
import type { Task, Priority, Category } from "@/lib/types"

// In-memory store with event-driven reactivity
let tasks: Task[] = []
const listeners = new Set<() => void>()

function emitChange() {
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return tasks
}

const EMPTY_TASKS: Task[] = []
function getServerSnapshot() {
  return EMPTY_TASKS
}

export function useTasks() {
  const currentTasks = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const addTask = useCallback(
    (title: string, priority: Priority, category: Category, dueTime: string | null) => {
      const newTask: Task = {
        id: crypto.randomUUID(),
        title,
        priority,
        category,
        dueTime,
        completed: false,
        createdAt: Date.now(),
        order: tasks.length,
      }
      tasks = [...tasks, newTask]
      emitChange()
    },
    []
  )

  const toggleTask = useCallback((id: string) => {
    tasks = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    emitChange()
  }, [])

  const deleteTask = useCallback((id: string) => {
    tasks = tasks.filter((t) => t.id !== id)
    emitChange()
  }, [])

  const updateTask = useCallback(
    (id: string, updates: Partial<Omit<Task, "id" | "createdAt">>) => {
      tasks = tasks.map((t) => (t.id === id ? { ...t, ...updates } : t))
      emitChange()
    },
    []
  )

  const reorderTasks = useCallback((reordered: Task[]) => {
    tasks = reordered
    emitChange()
  }, [])

  return {
    tasks: currentTasks,
    addTask,
    toggleTask,
    deleteTask,
    updateTask,
    reorderTasks,
  }
}

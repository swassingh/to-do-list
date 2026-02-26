"use client"

import { useState, useCallback, useEffect } from "react"
import { signOut } from "next-auth/react"
import type { Task, Priority, Category } from "@/lib/types"
import type { Timeframe } from "@/lib/types"

const API_TASKS = "/api/tasks"

async function fetchTasks(status: "all" | "active" | "completed" = "all"): Promise<Task[]> {
  const res = await fetch(`${API_TASKS}?status=${status}`)
  if (!res.ok) {
    if (res.status === 401) throw new Error("UNAUTHORIZED")
    if (res.status === 503) throw new Error("BACKEND_UNAVAILABLE")
    throw new Error(res.statusText || "Failed to fetch tasks")
  }
  return res.json()
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setError(null)
    try {
      const data = await fetchTasks("all")
      setTasks(data)
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to load tasks"
      setError(message)
      setTasks([])
      // Server rejected the session (e.g. cookie invalid after URL/secret change). Sign out so client state matches.
      if (message === "UNAUTHORIZED") {
        signOut({ callbackUrl: "/signin" })
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addTask = useCallback(
    async (
      title: string,
      priority: Priority,
      category: Category,
      dueTime: string | null,
      options?: { parentGoalId?: string; timeframe?: Timeframe }
    ): Promise<Task> => {
      const res = await fetch(API_TASKS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          priority,
          category,
          dueTime,
          parentGoalId: options?.parentGoalId,
          timeframe: options?.timeframe ?? "daily",
        }),
      })
      if (!res.ok) {
        if (res.status === 401) throw new Error("UNAUTHORIZED")
        if (res.status === 503) throw new Error("BACKEND_UNAVAILABLE")
        const err = await res.json().catch(() => ({}))
        throw new Error((err as { error?: string }).error || res.statusText)
      }
      const newTask: Task = await res.json()
      setTasks((prev) => [...prev, newTask].sort((a, b) => a.order - b.order))
      return newTask
    },
    []
  )

  const toggleTask = useCallback(async (id: string) => {
    const task = tasks.find((t) => t.id === id)
    if (!task) return
    const res = await fetch(`${API_TASKS}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed }),
    })
    if (!res.ok) {
      if (res.status === 401) setError("UNAUTHORIZED")
      else if (res.status === 503) setError("BACKEND_UNAVAILABLE")
      return
    }
    const updated: Task = await res.json()
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
  }, [tasks])

  const deleteTask = useCallback(async (id: string) => {
    const res = await fetch(`${API_TASKS}/${id}`, { method: "DELETE" })
    if (!res.ok) {
      if (res.status === 401) setError("UNAUTHORIZED")
      else if (res.status === 503) setError("BACKEND_UNAVAILABLE")
      return
    }
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const updateTask = useCallback(
    async (id: string, updates: Partial<Omit<Task, "id" | "createdAt">>) => {
      const res = await fetch(`${API_TASKS}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      })
      if (!res.ok) {
        if (res.status === 401) setError("UNAUTHORIZED")
        else if (res.status === 503) setError("BACKEND_UNAVAILABLE")
        return
      }
      const updated: Task = await res.json()
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
    },
    []
  )

  const reorderTasks = useCallback(async (reordered: Task[]) => {
    setTasks(reordered)
    await Promise.all(
      reordered.map((t, i) =>
        fetch(`${API_TASKS}/${t.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order: i }),
        })
      )
    )
  }, [])

  return {
    tasks,
    loading,
    error,
    refresh,
    addTask,
    toggleTask,
    deleteTask,
    updateTask,
    reorderTasks,
  }
}

"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import { ListChecks, Target, CheckSquare, LogOut } from "lucide-react"
import { useTasks } from "@/hooks/use-tasks"
import { useGoals } from "@/hooks/use-goals"
import { ThemeToggle } from "@/components/theme-toggle"
import { NotificationBanner } from "@/components/notification-banner"
import { TaskInput } from "@/components/task-input"
import { TaskList } from "@/components/task-list"
import { ProgressSidebar } from "@/components/progress-sidebar"
import { GoalPanel } from "@/components/goal-panel"
import { GoalEditDialog } from "@/components/goal-edit-dialog"
import { Kbd } from "@/components/ui/kbd"
import { HelpButton } from "@/components/help-button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"

type ViewMode = "tasks" | "goals"

export default function DailyTodoPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const {
    tasks,
    loading,
    error,
    refresh,
    addTask,
    toggleTask,
    deleteTask,
    updateTask,
    reorderTasks,
  } = useTasks()
  const {
    goals,
    addGoal,
    updateGoal,
    deleteGoal,
    toggleGoalStatus,
    getGoalProgress,
    linkTaskToGoal,
    unlinkTaskFromGoal,
  } = useGoals(tasks)

  const [view, setView] = useState<ViewMode>("tasks")
  const [goalsPanelOpen, setGoalsPanelOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState<import("@/lib/types").Goal | null>(null)
  const taskInputRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/signin")
    }
  }, [status, router])

  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "n") {
        e.preventDefault()
        if (view === "tasks") {
          taskInputRef.current?.querySelector("input")?.focus()
        } else {
          setGoalsPanelOpen(true)
        }
      }
    }
    window.addEventListener("keydown", handleKeydown)
    return () => window.removeEventListener("keydown", handleKeydown)
  }, [view])

  const handleGoalClick = (goalId: string) => {
    setGoalsPanelOpen(true)
    requestAnimationFrame(() => {
      const el = document.getElementById(`goal-${goalId}`)
      el?.scrollIntoView({ behavior: "smooth", block: "nearest" })
    })
  }

  if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-sm text-muted-foreground">Loading…</div>
      </main>
    )
  }

  if (status === "unauthenticated") {
    return null
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 md:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-foreground">
                <ListChecks className="size-7 text-primary" />
                Daily To-Do List
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Reminders at 12:00 PM (create tasks) and 9:00 PM (review
                progress) {"·"} Press{" "}
                <Kbd>Ctrl</Kbd>
                <span className="text-muted-foreground">+</span>
                <Kbd>N</Kbd>{" "}
                to {view === "tasks" ? "add task" : "open goals"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Tabs value={view} onValueChange={(v) => setView(v as ViewMode)}>
                <TabsList className="h-9">
                  <TabsTrigger value="tasks" className="gap-1.5 text-xs">
                    <CheckSquare className="size-3.5" />
                    Tasks
                  </TabsTrigger>
                  <TabsTrigger value="goals" className="gap-1.5 text-xs">
                    <Target className="size-3.5" />
                    Goals
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setGoalsPanelOpen(true)}
                className="gap-1.5"
              >
                <Target className="size-3.5" />
                Goals
              </Button>
              <span className="max-w-[140px] truncate text-xs text-muted-foreground" title={session?.user?.email ?? undefined}>
                {session?.user?.email}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5"
                onClick={() => signOut({ callbackUrl: "/signin" })}
              >
                <LogOut className="size-3.5" />
                Sign out
              </Button>
              <ThemeToggle />
            </div>
          </div>

          {/* Notification Banner */}
          <div className="mb-6">
            <NotificationBanner />
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
              {error === "UNAUTHORIZED"
                ? "Session expired. Please sign in again."
                : error === "BACKEND_UNAVAILABLE"
                  ? "Tasks backend is not configured. Add MONGODB_URI to .env.local to persist tasks."
                  : `Failed to load tasks: ${error}`}
              {error === "UNAUTHORIZED" ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="ml-3"
                  onClick={() => signOut({ callbackUrl: "/signin" })}
                >
                  Sign in again
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="ml-3"
                  onClick={() => refresh()}
                >
                  Retry
                </Button>
              )}
            </div>
          )}

          {view === "tasks" && (
            <>
              <div ref={taskInputRef} className="mb-6">
                <TaskInput
                  onAddTask={addTask}
                  goals={goals.filter((g) => g.status === "active")}
                  onLinkTaskToGoal={linkTaskToGoal}
                />
              </div>
              {loading ? (
                <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
                  Loading tasks…
                </div>
              ) : (
                <TaskList
                  tasks={tasks}
                  goals={goals}
                  onToggle={toggleTask}
                  onDelete={deleteTask}
                  onUpdate={updateTask}
                  onReorder={reorderTasks}
                  onGoalClick={handleGoalClick}
                />
              )}
            </>
          )}

          {view === "goals" && (
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="mb-4 text-sm text-muted-foreground">
                Manage your goal hierarchy here. Open the Goals panel for the full tree and to add goals.
              </p>
              <Button onClick={() => setGoalsPanelOpen(true)} variant="default">
                Open goal hierarchy
              </Button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="w-full shrink-0 lg:w-80">
          <ProgressSidebar
            tasks={tasks}
            goals={goals}
            getGoalProgress={getGoalProgress}
            onGoalsClick={() => setGoalsPanelOpen(true)}
          />
        </aside>
      </div>

      <GoalPanel
        open={goalsPanelOpen}
        onOpenChange={setGoalsPanelOpen}
        goals={goals}
        tasks={tasks}
        getGoalProgress={getGoalProgress}
        onAddGoal={addGoal}
        onEditGoal={(goal) => setEditingGoal(goal)}
        onDeleteGoal={deleteGoal}
        onToggleGoalStatus={toggleGoalStatus}
        onUnlinkTask={unlinkTaskFromGoal}
      />

      <GoalEditDialog
        goal={editingGoal}
        open={!!editingGoal}
        onOpenChange={(open) => !open && setEditingGoal(null)}
        onSave={(id, updates) => {
          updateGoal(id, updates)
          setEditingGoal(null)
        }}
      />

      <HelpButton />
    </main>
  )
}

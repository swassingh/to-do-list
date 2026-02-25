"use client"

import { ListChecks } from "lucide-react"
import { useTasks } from "@/hooks/use-tasks"
import { ThemeToggle } from "@/components/theme-toggle"
import { NotificationBanner } from "@/components/notification-banner"
import { TaskInput } from "@/components/task-input"
import { TaskList } from "@/components/task-list"
import { ProgressSidebar } from "@/components/progress-sidebar"
import { Kbd } from "@/components/ui/kbd"
import { HelpButton } from "@/components/help-button"

export default function DailyTodoPage() {
  const { tasks, addTask, toggleTask, deleteTask, updateTask, reorderTasks } =
    useTasks()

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
                to add task
              </p>
            </div>
            <ThemeToggle />
          </div>

          {/* Notification Banner */}
          <div className="mb-6">
            <NotificationBanner />
          </div>

          {/* Task Input */}
          <div className="mb-6">
            <TaskInput onAddTask={addTask} />
          </div>

          {/* Task List */}
          <TaskList
            tasks={tasks}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onUpdate={updateTask}
            onReorder={reorderTasks}
          />
        </div>

        {/* Sidebar */}
        <aside className="w-full shrink-0 lg:w-80">
          <ProgressSidebar tasks={tasks} />
        </aside>
      </div>

      <HelpButton />
    </main>
  )
}

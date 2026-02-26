"use client"

import { useState, useRef, useEffect } from "react"
import { HelpCircle, X, Keyboard, Bell, GripVertical, MousePointerClick } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function HelpButton() {
  const [open, setOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  return (
    <div className="fixed bottom-6 right-6 z-50" ref={panelRef}>
      {open && (
        <div className="mb-3 w-80 rounded-xl border border-border bg-card p-5 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Help & Shortcuts</h3>
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => setOpen(false)}
            >
              <X className="size-4" />
              <span className="sr-only">Close help</span>
            </Button>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                <Keyboard className="size-3.5" />
                Keyboard Shortcuts
              </h4>
              <div className="flex flex-col gap-1.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-foreground">Add new task</span>
                  <span className="flex items-center gap-0.5">
                    <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 text-xs font-mono text-muted-foreground">Ctrl</kbd>
                    <span className="text-muted-foreground text-xs">+</span>
                    <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 text-xs font-mono text-muted-foreground">N</kbd>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-foreground">Save edit</span>
                  <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 text-xs font-mono text-muted-foreground">Enter</kbd>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-foreground">Cancel edit</span>
                  <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 text-xs font-mono text-muted-foreground">Esc</kbd>
                </div>
              </div>
            </div>

            <div className="h-px bg-border" />

            <div>
              <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                <MousePointerClick className="size-3.5" />
                Interactions
              </h4>
              <ul className="flex flex-col gap-1.5 text-sm text-foreground">
                <li className="flex items-start gap-2">
                  <GripVertical className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  Drag tasks to reorder them
                </li>
                <li className="flex items-start gap-2">
                  <MousePointerClick className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  Double-click to edit a task
                </li>
              </ul>
            </div>

            <div className="h-px bg-border" />

            <div>
              <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Goals
              </h4>
              <ul className="flex flex-col gap-1.5 text-sm text-foreground">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                  Goals can be daily, weekly, monthly, or yearly. Long-term goals act as parents to smaller sub-tasks.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                  Link tasks to a goal via the &quot;Link to Goal&quot; dropdown when adding a task, or from the goal panel.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                  Completing sub-tasks automatically updates the parent goal&apos;s progress bar.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                  Use the Tasks / Goals tabs to switch views. Open the Goals panel for the full hierarchy.
                </li>
              </ul>
            </div>

            <div className="h-px bg-border" />

            <div>
              <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                <Bell className="size-3.5" />
                Reminders
              </h4>
              <ul className="flex flex-col gap-1.5 text-sm text-foreground">
                <li className="flex items-center gap-2">
                  <span className="size-1.5 shrink-0 rounded-full bg-stat-blue-text" />
                  Plan your day reminder (default 12:00 PM)
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 shrink-0 rounded-full bg-stat-purple-text" />
                  Review progress reminder (default 9:00 PM)
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                  Use &quot;Adjust times&quot; in the notification banner to set your preferred times.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex size-12 items-center justify-center rounded-full shadow-lg transition-all",
          "bg-foreground text-background hover:scale-105",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          open && "rotate-45"
        )}
        aria-label={open ? "Close help" : "Open help"}
      >
        {open ? <X className="size-5" /> : <HelpCircle className="size-5" />}
      </button>
    </div>
  )
}

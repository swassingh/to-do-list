"use client"

import { useState } from "react"
import { Bell, BellOff, BellRing, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useNotifications } from "@/hooks/use-notifications"

function formatTimeForDisplay(time: string): string {
  const [h, m] = time.split(":").map(Number)
  if (h === 0) return `12:${String(m).padStart(2, "0")} AM`
  if (h === 12) return `12:${String(m).padStart(2, "0")} PM`
  if (h < 12) return `${h}:${String(m).padStart(2, "0")} AM`
  return `${h - 12}:${String(m).padStart(2, "0")} PM`
}

export function NotificationBanner() {
  const { permission, requestPermission, reminderTimes, setReminderTimes } =
    useNotifications()
  const [open, setOpen] = useState(false)
  const [planTime, setPlanTime] = useState(reminderTimes.plan)
  const [reviewTime, setReviewTime] = useState(reminderTimes.review)

  const handleSaveTimes = () => {
    setReminderTimes(planTime, reviewTime)
    setOpen(false)
  }

  if (permission === "granted") {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-stat-green bg-stat-green/30 px-4 py-3">
        <BellRing className="size-4 shrink-0 text-stat-green-text" />
        <p className="flex-1 text-sm text-stat-green-text">
          Reminders at {formatTimeForDisplay(reminderTimes.plan)} (plan) and{" "}
          {formatTimeForDisplay(reminderTimes.review)} (review)
        </p>
        <Popover open={open} onOpenChange={(o) => {
          setOpen(o)
          if (o) {
            setPlanTime(reminderTimes.plan)
            setReviewTime(reminderTimes.review)
          }
        }}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="shrink-0 gap-1.5 text-stat-green-text border-stat-green-text/40 hover:bg-stat-green/20">
              <Clock className="size-3.5" />
              Adjust times
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72" align="end">
            <div className="space-y-4">
              <h4 className="font-medium text-sm">Reminder times</h4>
              <div className="grid gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="plan-time" className="text-xs">
                    Plan your day
                  </Label>
                  <Input
                    id="plan-time"
                    type="time"
                    value={planTime}
                    onChange={(e) => setPlanTime(e.target.value)}
                    className="h-9"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="review-time" className="text-xs">
                    Review progress
                  </Label>
                  <Input
                    id="review-time"
                    type="time"
                    value={reviewTime}
                    onChange={(e) => setReviewTime(e.target.value)}
                    className="h-9"
                  />
                </div>
              </div>
              <Button size="sm" className="w-full" onClick={handleSaveTimes}>
                Save
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    )
  }

  if (permission === "denied") {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
        <BellOff className="size-4 shrink-0 text-destructive" />
        <p className="flex-1 text-sm text-destructive">
          Notifications are blocked. Please enable them in your browser settings to receive reminders.
        </p>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-notification-border bg-notification-bg px-4 py-3">
      <Bell className="size-4 shrink-0 text-primary" />
      <p className="flex-1 text-sm text-foreground">
        Enable notifications to receive reminders
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={requestPermission}
        className="shrink-0"
      >
        Enable Notifications
      </Button>
    </div>
  )
}

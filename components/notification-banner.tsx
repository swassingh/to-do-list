"use client"

import { Bell, BellOff, BellRing } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useNotifications } from "@/hooks/use-notifications"

export function NotificationBanner() {
  const { permission, requestPermission } = useNotifications()

  if (permission === "granted") {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-stat-green bg-stat-green/30 px-4 py-3">
        <BellRing className="size-4 shrink-0 text-stat-green-text" />
        <p className="flex-1 text-sm text-stat-green-text">
          Notifications enabled - you{"'"}ll receive reminders at 12:00 PM and 9:00 PM
        </p>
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

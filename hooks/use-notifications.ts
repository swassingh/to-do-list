"use client"

import { useState, useEffect, useCallback, useRef } from "react"

const REMINDER_STORAGE_KEY = "daily-todo-reminder-times"
const DEFAULT_PLAN = "12:00"
const DEFAULT_REVIEW = "21:00"

export type ReminderTimes = { plan: string; review: string }

function loadReminderTimes(): ReminderTimes {
  if (typeof window === "undefined") return { plan: DEFAULT_PLAN, review: DEFAULT_REVIEW }
  try {
    const raw = localStorage.getItem(REMINDER_STORAGE_KEY)
    if (!raw) return { plan: DEFAULT_PLAN, review: DEFAULT_REVIEW }
    const parsed = JSON.parse(raw) as ReminderTimes
    if (typeof parsed?.plan === "string" && typeof parsed?.review === "string") {
      return { plan: parsed.plan, review: parsed.review }
    }
  } catch {
    // ignore
  }
  return { plan: DEFAULT_PLAN, review: DEFAULT_REVIEW }
}

function parseTime(time: string): { hours: number; minutes: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim())
  if (!match) return null
  const hours = parseInt(match[1], 10)
  const minutes = parseInt(match[2], 10)
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
  return { hours, minutes }
}

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const [reminderTimes, setReminderTimesState] = useState<ReminderTimes>(() =>
    loadReminderTimes()
  )
  const sentRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission)
      setReminderTimesState(loadReminderTimes())
    }
  }, [])

  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) return "denied" as NotificationPermission
    const result = await Notification.requestPermission()
    setPermission(result)
    return result
  }, [])

  const setReminderTimes = useCallback((plan: string, review: string) => {
    const next = { plan, review }
    setReminderTimesState(next)
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
    }
  }, [])

  const sendNotification = useCallback(
    (title: string, body: string) => {
      if (permission !== "granted") return
      try {
        new Notification(title, {
          body,
          icon: "/icon.svg",
          tag: title,
        })
      } catch {
        // Notifications may not be supported in all contexts
      }
    },
    [permission]
  )

  useEffect(() => {
    if (permission !== "granted") return

    const checkSchedule = () => {
      const times = loadReminderTimes()
      const planTime = parseTime(times.plan)
      const reviewTime = parseTime(times.review)

      const now = new Date()
      const hours = now.getHours()
      const minutes = now.getMinutes()
      const todayKey = now.toDateString()

      const planKey = `plan-${todayKey}`
      const reviewKey = `review-${todayKey}`

      if (planTime && hours === planTime.hours && minutes === planTime.minutes && !sentRef.current.has(planKey)) {
        sentRef.current.add(planKey)
        sendNotification(
          "Time to plan your day!",
          "Have you added all your tasks for today? Open your Daily To-Do List and get organized."
        )
      }

      if (reviewTime && hours === reviewTime.hours && minutes === reviewTime.minutes && !sentRef.current.has(reviewKey)) {
        sentRef.current.add(reviewKey)
        sendNotification(
          "Review your progress!",
          "Time to check which tasks you've completed today."
        )
      }
    }

    checkSchedule()
    const interval = setInterval(checkSchedule, 30_000)
    return () => clearInterval(interval)
  }, [permission, sendNotification])

  return {
    permission,
    requestPermission,
    sendNotification,
    reminderTimes,
    setReminderTimes,
  }
}

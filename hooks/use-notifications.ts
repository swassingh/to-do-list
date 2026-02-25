"use client"

import { useState, useEffect, useCallback, useRef } from "react"

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const sentRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission)
    }
  }, [])

  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) return "denied" as NotificationPermission
    const result = await Notification.requestPermission()
    setPermission(result)
    return result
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

  // Scheduled reminders: 12:00 PM (create tasks) and 9:00 PM (review progress)
  useEffect(() => {
    if (permission !== "granted") return

    const checkSchedule = () => {
      const now = new Date()
      const hours = now.getHours()
      const minutes = now.getMinutes()
      const todayKey = now.toDateString()

      const noonKey = `noon-${todayKey}`
      const nightKey = `night-${todayKey}`

      if (hours === 12 && minutes === 0 && !sentRef.current.has(noonKey)) {
        sentRef.current.add(noonKey)
        sendNotification(
          "Time to plan your day!",
          "Have you added all your tasks for today? Open your Daily To-Do List and get organized."
        )
      }

      if (hours === 21 && minutes === 0 && !sentRef.current.has(nightKey)) {
        sentRef.current.add(nightKey)
        sendNotification(
          "Review your progress!",
          "It's 9:00 PM - time to check which tasks you've completed today."
        )
      }
    }

    // Check immediately and every 30 seconds
    checkSchedule()
    const interval = setInterval(checkSchedule, 30_000)
    return () => clearInterval(interval)
  }, [permission, sendNotification])

  return {
    permission,
    requestPermission,
    sendNotification,
  }
}

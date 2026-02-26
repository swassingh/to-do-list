import { NextRequest, NextResponse } from "next/server"
import { getSessionUserId } from "@/lib/auth"
import { getTasksCollection } from "@/lib/db"
import type { TaskDocument } from "@/lib/db"
import { taskCreateSchema } from "@/lib/schemas"
import type { Task } from "@/lib/types"

const statusParamSchema = ["active", "completed", "all"] as const

function toTask(doc: TaskDocument): Task {
  return {
    id: doc.id,
    title: doc.title,
    priority: doc.priority as Task["priority"],
    category: doc.category as Task["category"],
    dueTime: doc.dueTime,
    completed: doc.completed,
    createdAt: doc.createdAt,
    order: doc.order,
    parentGoalId: doc.parentGoalId,
    timeframe: doc.timeframe as Task["timeframe"],
  }
}

export async function GET(request: NextRequest) {
  const userId = await getSessionUserId()
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const coll = await getTasksCollection()
  if (!coll) {
    return NextResponse.json(
      { error: "Database not configured. Set MONGODB_URI." },
      { status: 503 }
    )
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status") ?? "all"
  if (!statusParamSchema.includes(status as (typeof statusParamSchema)[number])) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 })
  }
  const category = searchParams.get("category")
  const timeframe = searchParams.get("timeframe")
  const limit = Math.min(Number(searchParams.get("limit")) || 500, 500)
  const offset = Math.max(0, Number(searchParams.get("offset")) || 0)

  const filter: Record<string, unknown> = { userId }
  if (status === "active") filter.completed = false
  else if (status === "completed") filter.completed = true
  if (category) filter.category = category
  if (timeframe) filter.timeframe = timeframe

  const tasks = await coll
    .find(filter)
    .sort({ order: 1, createdAt: 1 })
    .skip(offset)
    .limit(limit)
    .toArray()

  const result: Task[] = tasks.map(toTask)
  return NextResponse.json(result)
}

export async function POST(request: NextRequest) {
  const userId = await getSessionUserId()
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const coll = await getTasksCollection()
  if (!coll) {
    return NextResponse.json(
      { error: "Database not configured. Set MONGODB_URI." },
      { status: 503 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const parsed = taskCreateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { title, priority, category, dueTime = null, parentGoalId, timeframe } = parsed.data
  const id = crypto.randomUUID()
  const createdAt = Date.now()
  const count = await coll.countDocuments({ userId })
  const order = count
  const completed = false
  const status = "active" as const

  const doc: TaskDocument = {
    id,
    userId,
    title,
    priority,
    category,
    dueTime,
    completed,
    status,
    createdAt,
    order,
    parentGoalId,
    timeframe,
  }

  await coll.insertOne(doc)

  const task: Task = toTask(doc)
  return NextResponse.json(task, { status: 201 })
}

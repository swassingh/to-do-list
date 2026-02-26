import { NextRequest, NextResponse } from "next/server"
import { getSessionUserId } from "@/lib/auth"
import { getTasksCollection } from "@/lib/db"
import type { TaskDocument } from "@/lib/db"
import { taskPatchSchema } from "@/lib/schemas"
import type { Task } from "@/lib/types"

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

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

  const { id } = await params
  const doc = await coll.findOne({ id, userId })
  if (!doc) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 })
  }

  return NextResponse.json(toTask(doc as TaskDocument))
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

  const { id } = await params
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const parsed = taskPatchSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const data = parsed.data
  const setUpdates: Partial<TaskDocument> = {}
  if (data.title !== undefined) setUpdates.title = data.title
  if (data.priority !== undefined) setUpdates.priority = data.priority
  if (data.category !== undefined) setUpdates.category = data.category
  if (data.dueTime !== undefined) setUpdates.dueTime = data.dueTime
  if (data.order !== undefined) setUpdates.order = data.order
  if (data.timeframe !== undefined) setUpdates.timeframe = data.timeframe
  if (data.completed !== undefined) {
    setUpdates.completed = data.completed
    setUpdates.status = data.completed ? "completed" : "active"
  }
  if (data.parentGoalId !== undefined && data.parentGoalId !== null) {
    setUpdates.parentGoalId = data.parentGoalId
  }

  const updateOp: {
    $set: Partial<TaskDocument>
    $unset?: { parentGoalId: 1 }
  } = { $set: setUpdates }
  if (data.parentGoalId === null) {
    updateOp.$unset = { parentGoalId: 1 }
  }

  const result = await coll.findOneAndUpdate(
    { id, userId },
    updateOp,
    { returnDocument: "after" }
  )

  if (!result) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 })
  }

  return NextResponse.json(toTask(result as TaskDocument))
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

  const { id } = await params
  const result = await coll.deleteOne({ id, userId })
  if (result.deletedCount === 0) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 })
  }

  return new NextResponse(null, { status: 204 })
}

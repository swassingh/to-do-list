import { z } from "zod"

const prioritySchema = z.enum(["low", "medium", "high", "urgent"])
const categorySchema = z.enum([
  "work",
  "personal",
  "health",
  "learning",
  "errands",
  "other",
])
const timeframeSchema = z.enum(["daily", "weekly", "monthly", "yearly"])
const goalStatusSchema = z.enum(["active", "completed", "cancelled"])

export const taskSchema = z
  .object({
    id: z.string().uuid(),
    title: z.string(),
    priority: prioritySchema,
    category: categorySchema,
    dueTime: z.string().nullable(),
    completed: z.boolean(),
    createdAt: z.number(),
    order: z.number(),
    parentGoalId: z.string().uuid().optional(),
    timeframe: timeframeSchema.optional(),
  })
  .strict()

export const taskCreateSchema = z
  .object({
    title: z.string().min(1).max(2000),
    priority: prioritySchema,
    category: categorySchema,
    dueTime: z.string().nullable().optional(),
    parentGoalId: z.string().uuid().optional(),
    timeframe: timeframeSchema.optional(),
  })
  .strict()

export const taskPatchSchema = z
  .object({
    title: z.string().min(1).max(2000).optional(),
    priority: prioritySchema.optional(),
    category: categorySchema.optional(),
    dueTime: z.string().nullable().optional(),
    completed: z.boolean().optional(),
    order: z.number().optional(),
    parentGoalId: z.string().uuid().nullable().optional(),
    timeframe: timeframeSchema.optional(),
  })
  .strict()

export const goalSchema = z
  .object({
    id: z.string().uuid(),
    title: z.string(),
    description: z.string(),
    timeframe: timeframeSchema,
    priority: prioritySchema,
    category: categorySchema,
    status: goalStatusSchema,
    createdAt: z.number(),
    startDate: z.string().nullable(),
    endDate: z.string().nullable(),
    childTaskIds: z.array(z.string().uuid()),
    childGoalIds: z.array(z.string().uuid()),
  })
  .strict()

const goalsArraySchema = z.array(goalSchema)

export type TaskSchema = z.infer<typeof taskSchema>
export type TaskCreateSchema = z.infer<typeof taskCreateSchema>
export type TaskPatchSchema = z.infer<typeof taskPatchSchema>
export type GoalSchema = z.infer<typeof goalSchema>

/**
 * Parse and validate goals from localStorage. Returns [] on parse error or
 * validation failure (e.g. malformed JSON or unknown keys like __proto__).
 */
export function parseGoalsFromStorage(raw: string): GoalSchema[] {
  try {
    const parsed: unknown = JSON.parse(raw)
    const result = goalsArraySchema.safeParse(parsed)
    if (result.success) return result.data
    if (process.env.NODE_ENV === "development") {
      console.warn("[goals] Validation failed:", result.error.flatten())
    }
    return []
  } catch {
    return []
  }
}

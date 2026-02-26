import { MongoClient, Db } from "mongodb"

const MONGODB_URI = process.env.MONGODB_URI
const DB_NAME = "daily-todo"

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

async function getClient(): Promise<MongoClient | null> {
  if (!MONGODB_URI) return null
  if (global._mongoClientPromise) {
    return global._mongoClientPromise
  }
  global._mongoClientPromise = MongoClient.connect(MONGODB_URI)
  return global._mongoClientPromise
}

export async function getDb(): Promise<Db | null> {
  const client = await getClient()
  if (!client) return null
  return client.db(DB_NAME)
}

export function getTasksCollection() {
  return getDb().then((db) => (db ? db.collection<TaskDocument>("tasks") : null))
}

export interface TaskDocument {
  id: string
  title: string
  priority: string
  category: string
  dueTime: string | null
  completed: boolean
  status: "active" | "completed"
  createdAt: number
  order: number
  parentGoalId?: string
  timeframe?: string
  userId?: string
}

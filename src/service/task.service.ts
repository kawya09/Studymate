import type { Task, TaskInput, TaskPriority, TaskStatus } from "@/types"
import {
  COLLECTIONS,
  asString,
  createUserDoc,
  removeUserDoc,
  subscribeToUserCollection,
  updateUserDoc
} from "./firestore"

const asPriority = (value: unknown): TaskPriority =>
  value === "high" || value === "low" ? value : "medium"

export const subscribeTasks = (
  uid: string,
  onData: (tasks: Task[]) => void,
  onError: (error: unknown) => void
) =>
  subscribeToUserCollection<Task>(
    COLLECTIONS.tasks,
    uid,
    (id, d) => {
      // Tasks saved by the original lecture project used `isComplete` / `createAt`.
      const status: TaskStatus =
        d.status === "completed" || (d.status === undefined && d.isComplete === true)
          ? "completed"
          : "pending"
      return {
        id,
        userId: asString(d.userId),
        title: asString(d.title, "Untitled task"),
        description: asString(d.description),
        subjectId: asString(d.subjectId),
        subjectName: asString(d.subjectName),
        dueDate: asString(d.dueDate),
        priority: asPriority(d.priority),
        status,
        completedAt: typeof d.completedAt === "string" ? d.completedAt : null,
        createdAt: asString(d.createdAt, asString(d.createAt))
      }
    },
    onData,
    onError
  )

export const addTask = (input: TaskInput) =>
  createUserDoc(COLLECTIONS.tasks, {
    ...input,
    completedAt: input.status === "completed" ? new Date().toISOString() : null
  })

export const updateTask = (id: string, input: TaskInput, previous?: Task) =>
  updateUserDoc(COLLECTIONS.tasks, id, {
    ...input,
    completedAt:
      input.status === "completed"
        ? (previous?.completedAt ?? new Date().toISOString())
        : null
  })

export const setTaskStatus = (id: string, status: TaskStatus) =>
  updateUserDoc(COLLECTIONS.tasks, id, {
    status,
    completedAt: status === "completed" ? new Date().toISOString() : null
  })

export const deleteTask = (id: string) => removeUserDoc(COLLECTIONS.tasks, id)

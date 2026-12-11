export type TaskPriority = "high" | "medium" | "low"
export type TaskStatus = "pending" | "completed"

/** Fields shared by every document stored under a student's account. */
interface UserOwned {
  id: string
  userId: string
  createdAt: string
}

export interface Subject extends UserOwned {
  name: string
  description: string
  color: string
}
export type SubjectInput = Pick<Subject, "name" | "description" | "color">

export interface Task extends UserOwned {
  title: string
  description: string
  subjectId: string
  subjectName: string
  /** `YYYY-MM-DD`, or an empty string for tasks created before due dates existed. */
  dueDate: string
  priority: TaskPriority
  status: TaskStatus
  completedAt: string | null
}
export type TaskInput = Pick<
  Task,
  | "title"
  | "description"
  | "subjectId"
  | "subjectName"
  | "dueDate"
  | "priority"
  | "status"
>

export interface StudySession extends UserOwned {
  subjectId: string
  subjectName: string
  /** `YYYY-MM-DD` */
  date: string
  /** `HH:mm` (24 hour) */
  startTime: string
  /** `HH:mm` (24 hour) */
  endTime: string
  notes: string
  /** True once the student has finished the session; only these count as studied hours. */
  completed: boolean
}
export type StudySessionInput = Pick<
  StudySession,
  | "subjectId"
  | "subjectName"
  | "date"
  | "startTime"
  | "endTime"
  | "notes"
  | "completed"
>

export interface Exam extends UserOwned {
  subjectId: string
  subjectName: string
  /** `YYYY-MM-DD` */
  date: string
  /** `HH:mm` (24 hour) */
  time: string
  description: string
}
export type ExamInput = Pick<
  Exam,
  "subjectId" | "subjectName" | "date" | "time" | "description"
>

export interface UserProfile {
  institution: string
  program: string
  dailyGoalHours: number
}

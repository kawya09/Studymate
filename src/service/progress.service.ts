import { FALLBACK_SUBJECT_COLOR } from "@/constants/theme"
import type { Exam, StudySession, Subject, Task } from "@/types"
import {
  daysUntil,
  getDayInitial,
  getWeekDays,
  minutesBetween,
  timeToMinutes,
  toDateKey
} from "@/utils/date"

export interface DayProgress {
  dateKey: string
  label: string
  plannedMinutes: number
  studiedMinutes: number
  isToday: boolean
}

export interface SubjectProgress {
  subjectId: string
  name: string
  color: string
  totalTasks: number
  completedTasks: number
  /** Task completion for this subject, 0-100. */
  percent: number
  studiedMinutes: number
}

export interface ProgressSummary {
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  overdueTasks: number
  /** completed / total tasks, 0-100 */
  completionPercent: number
  /** Minutes of sessions the student marked as completed. */
  totalStudiedMinutes: number
  totalPlannedMinutes: number
  today: {
    studiedMinutes: number
    plannedMinutes: number
    goalMinutes: number
    /** studied / daily goal, 0-100 (capped) */
    percent: number
    sessionsDone: number
    sessionsTotal: number
  }
  week: {
    days: DayProgress[]
    studiedMinutes: number
    plannedMinutes: number
    /** studied / planned this week, 0-100 */
    percent: number
  }
  subjects: SubjectProgress[]
}

export interface Deadline {
  key: string
  kind: "task" | "exam"
  id: string
  title: string
  subjectName: string
  subjectId: string
  date: string
  daysLeft: number
}

const percentOf = (part: number, whole: number) =>
  whole <= 0 ? 0 : Math.min(100, Math.round((part / whole) * 100))

const sessionMinutes = (s: StudySession) => minutesBetween(s.startTime, s.endTime)

export const calculateProgress = (
  data: { tasks: Task[]; sessions: StudySession[]; subjects: Subject[] },
  dailyGoalHours: number,
  now: Date = new Date()
): ProgressSummary => {
  const { tasks, sessions, subjects } = data
  const todayKey = toDateKey(now)

  const completedTasks = tasks.filter((t) => t.status === "completed").length
  const pendingTasks = tasks.length - completedTasks
  const overdueTasks = tasks.filter(
    (t) => t.status === "pending" && t.dueDate && daysUntil(t.dueDate, now) < 0
  ).length

  const doneSessions = sessions.filter((s) => s.completed)
  const totalStudiedMinutes = doneSessions.reduce((sum, s) => sum + sessionMinutes(s), 0)
  const totalPlannedMinutes = sessions.reduce((sum, s) => sum + sessionMinutes(s), 0)

  const todaySessions = sessions.filter((s) => s.date === todayKey)
  const todayStudied = todaySessions
    .filter((s) => s.completed)
    .reduce((sum, s) => sum + sessionMinutes(s), 0)
  const goalMinutes = Math.round(dailyGoalHours * 60)

  const days: DayProgress[] = getWeekDays(now).map((d) => {
    const key = toDateKey(d)
    const daySessions = sessions.filter((s) => s.date === key)
    return {
      dateKey: key,
      label: getDayInitial(d),
      plannedMinutes: daySessions.reduce((sum, s) => sum + sessionMinutes(s), 0),
      studiedMinutes: daySessions
        .filter((s) => s.completed)
        .reduce((sum, s) => sum + sessionMinutes(s), 0),
      isToday: key === todayKey
    }
  })
  const weekStudied = days.reduce((sum, d) => sum + d.studiedMinutes, 0)
  const weekPlanned = days.reduce((sum, d) => sum + d.plannedMinutes, 0)

  // Group by subject id. Subjects that were deleted keep the name stored on the task/session.
  const bySubject = new Map<string, SubjectProgress>()
  const ensure = (subjectId: string, fallbackName: string) => {
    const key = subjectId || "none"
    let entry = bySubject.get(key)
    if (!entry) {
      const subject = subjects.find((s) => s.id === subjectId)
      entry = {
        subjectId: key,
        name: subject?.name ?? (fallbackName || "No subject"),
        color: subject?.color ?? FALLBACK_SUBJECT_COLOR,
        totalTasks: 0,
        completedTasks: 0,
        percent: 0,
        studiedMinutes: 0
      }
      bySubject.set(key, entry)
    }
    return entry
  }
  subjects.forEach((s) => ensure(s.id, s.name))
  tasks.forEach((t) => {
    const entry = ensure(t.subjectId, t.subjectName)
    entry.totalTasks += 1
    if (t.status === "completed") entry.completedTasks += 1
  })
  doneSessions.forEach((s) => {
    ensure(s.subjectId, s.subjectName).studiedMinutes += sessionMinutes(s)
  })
  const subjectProgress = [...bySubject.values()]
    .map((s) => ({ ...s, percent: percentOf(s.completedTasks, s.totalTasks) }))
    .sort((a, b) => b.studiedMinutes - a.studiedMinutes || a.name.localeCompare(b.name))

  return {
    totalTasks: tasks.length,
    completedTasks,
    pendingTasks,
    overdueTasks,
    completionPercent: percentOf(completedTasks, tasks.length),
    totalStudiedMinutes,
    totalPlannedMinutes,
    today: {
      studiedMinutes: todayStudied,
      plannedMinutes: todaySessions.reduce((sum, s) => sum + sessionMinutes(s), 0),
      goalMinutes,
      percent: percentOf(todayStudied, goalMinutes),
      sessionsDone: todaySessions.filter((s) => s.completed).length,
      sessionsTotal: todaySessions.length
    },
    week: {
      days,
      studiedMinutes: weekStudied,
      plannedMinutes: weekPlanned,
      percent: percentOf(weekStudied, weekPlanned)
    },
    subjects: subjectProgress
  }
}

/** Sessions on a given day, earliest first. */
export const getSessionsForDate = (sessions: StudySession[], dateKey: string) =>
  sessions
    .filter((s) => s.date === dateKey)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))

/** Pending tasks (including overdue ones) and upcoming exams, soonest first. */
export const getUpcomingDeadlines = (
  tasks: Task[],
  exams: Exam[],
  limit = 5,
  now: Date = new Date()
): Deadline[] => {
  const items: Deadline[] = []
  tasks.forEach((t) => {
    if (t.status !== "pending" || !t.dueDate) return
    items.push({
      key: `task-${t.id}`,
      kind: "task",
      id: t.id,
      title: t.title,
      subjectName: t.subjectName,
      subjectId: t.subjectId,
      date: t.dueDate,
      daysLeft: daysUntil(t.dueDate, now)
    })
  })
  exams.forEach((e) => {
    const daysLeft = daysUntil(e.date, now)
    if (Number.isNaN(daysLeft) || daysLeft < 0) return
    items.push({
      key: `exam-${e.id}`,
      kind: "exam",
      id: e.id,
      title: `${e.subjectName || "Exam"} exam`,
      subjectName: e.subjectName,
      subjectId: e.subjectId,
      date: e.date,
      daysLeft
    })
  })
  return items
    .filter((i) => !Number.isNaN(i.daysLeft))
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, limit)
}

import React, { createContext, ReactNode, useEffect, useState } from "react"
import type { Exam, StudySession, Subject, Task, UserProfile } from "@/types"
import { useAuth } from "@/hooks/useAuth"
import { subscribeTasks } from "@/service/task.service"
import { subscribeSubjects } from "@/service/subject.service"
import { subscribeSessions } from "@/service/schedule.service"
import { subscribeExams } from "@/service/exam.service"
import { DEFAULT_PROFILE, subscribeProfile } from "@/service/profile.service"
import { getErrorMessage } from "@/utils/errors"
import { PRIORITY_RANK } from "@/constants/theme"
import { timeToMinutes } from "@/utils/date"

interface StudyDataContextType {
  tasks: Task[]
  subjects: Subject[]
  sessions: StudySession[]
  exams: Exam[]
  profile: UserProfile
  /** True until every collection has delivered its first result. */
  loading: boolean
  error: string | null
  getSubject: (id: string) => Subject | undefined
}

const empty: StudyDataContextType = {
  tasks: [],
  subjects: [],
  sessions: [],
  exams: [],
  profile: DEFAULT_PROFILE,
  loading: true,
  error: null,
  getSubject: () => undefined
}

export const StudyDataContext = createContext<StudyDataContextType>(empty)

type Key = "tasks" | "subjects" | "sessions" | "exams" | "profile"
const KEYS: Key[] = ["tasks", "subjects", "sessions", "exams", "profile"]

const byDateThenTime = (a: { date: string; startTime?: string; time?: string }, b: typeof a) =>
  a.date.localeCompare(b.date) ||
  timeToMinutes(a.startTime ?? a.time ?? "00:00") - timeToMinutes(b.startTime ?? b.time ?? "00:00")

/**
 * Keeps live Firestore listeners for everything the signed-in student owns, so the
 * lists, dashboard and progress screens always reflect the real data.
 */
export const StudyDataProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth()
  const uid = user?.uid

  const [tasks, setTasks] = useState<Task[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [exams, setExams] = useState<Exam[]>([])
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE)
  const [loaded, setLoaded] = useState<Record<Key, boolean>>({
    tasks: false,
    subjects: false,
    sessions: false,
    exams: false,
    profile: false
  })
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!uid) return
    const markLoaded = (key: Key) => setLoaded((prev) => ({ ...prev, [key]: true }))
    const fail = (key: Key) => (err: unknown) => {
      setError(getErrorMessage(err, "Couldn't load your data."))
      markLoaded(key)
    }
    const handle =
      <T,>(key: Key, set: (value: T) => void) =>
      (value: T) => {
        set(value)
        setError(null)
        markLoaded(key)
      }

    const unsubscribers = [
      subscribeTasks(uid, handle("tasks", setTasks), fail("tasks")),
      subscribeSubjects(uid, handle("subjects", setSubjects), fail("subjects")),
      subscribeSessions(uid, handle("sessions", setSessions), fail("sessions")),
      subscribeExams(uid, handle("exams", setExams), fail("exams")),
      subscribeProfile(uid, handle("profile", setProfile), fail("profile"))
    ]
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe())
  }, [uid])

  // The React Compiler memoises this; it only recomputes when the data changes.
  const value: StudyDataContextType = (() => {
    // Show the subject's current name (it may have been renamed); fall back to the
    // name saved on the document when the subject has since been deleted.
    const currentName = (subjectId: string, saved: string) =>
      subjects.find((s) => s.id === subjectId)?.name ?? saved

    const sortedTasks = tasks
      .map((t) => ({ ...t, subjectName: currentName(t.subjectId, t.subjectName) }))
      .sort(
        (a, b) =>
          Number(a.status === "completed") - Number(b.status === "completed") ||
          (a.dueDate || "9999").localeCompare(b.dueDate || "9999") ||
          PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
          b.createdAt.localeCompare(a.createdAt)
      )
    const sortedSubjects = [...subjects].sort((a, b) => a.name.localeCompare(b.name))
    return {
      tasks: sortedTasks,
      subjects: sortedSubjects,
      sessions: sessions
        .map((s) => ({ ...s, subjectName: currentName(s.subjectId, s.subjectName) }))
        .sort(byDateThenTime),
      exams: exams
        .map((e) => ({ ...e, subjectName: currentName(e.subjectId, e.subjectName) }))
        .sort(byDateThenTime),
      profile,
      loading: !KEYS.every((k) => loaded[k]),
      error,
      getSubject: (id) => subjects.find((s) => s.id === id)
    }
  })()

  return <StudyDataContext.Provider value={value}>{children}</StudyDataContext.Provider>
}

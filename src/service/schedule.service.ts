import type { StudySession, StudySessionInput } from "@/types"
import {
  COLLECTIONS,
  asBoolean,
  asString,
  createUserDoc,
  removeUserDoc,
  subscribeToUserCollection,
  updateUserDoc
} from "./firestore"

export const subscribeSessions = (
  uid: string,
  onData: (sessions: StudySession[]) => void,
  onError: (error: unknown) => void
) =>
  subscribeToUserCollection<StudySession>(
    COLLECTIONS.sessions,
    uid,
    (id, d) => ({
      id,
      userId: asString(d.userId),
      subjectId: asString(d.subjectId),
      subjectName: asString(d.subjectName),
      date: asString(d.date),
      startTime: asString(d.startTime, "00:00"),
      endTime: asString(d.endTime, "00:00"),
      notes: asString(d.notes),
      completed: asBoolean(d.completed),
      createdAt: asString(d.createdAt)
    }),
    onData,
    onError
  )

export const addSession = (input: StudySessionInput) => createUserDoc(COLLECTIONS.sessions, input)
export const updateSession = (id: string, input: StudySessionInput) =>
  updateUserDoc(COLLECTIONS.sessions, id, input)
export const setSessionCompleted = (id: string, completed: boolean) =>
  updateUserDoc(COLLECTIONS.sessions, id, { completed })
export const deleteSession = (id: string) => removeUserDoc(COLLECTIONS.sessions, id)

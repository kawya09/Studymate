import type { Exam, ExamInput } from "@/types"
import {
  COLLECTIONS,
  asString,
  createUserDoc,
  removeUserDoc,
  subscribeToUserCollection,
  updateUserDoc
} from "./firestore"

export const subscribeExams = (
  uid: string,
  onData: (exams: Exam[]) => void,
  onError: (error: unknown) => void
) =>
  subscribeToUserCollection<Exam>(
    COLLECTIONS.exams,
    uid,
    (id, d) => ({
      id,
      userId: asString(d.userId),
      subjectId: asString(d.subjectId),
      subjectName: asString(d.subjectName),
      date: asString(d.date),
      time: asString(d.time, "09:00"),
      description: asString(d.description),
      createdAt: asString(d.createdAt)
    }),
    onData,
    onError
  )

export const addExam = (input: ExamInput) => createUserDoc(COLLECTIONS.exams, input)
export const updateExam = (id: string, input: ExamInput) =>
  updateUserDoc(COLLECTIONS.exams, id, input)
export const deleteExam = (id: string) => removeUserDoc(COLLECTIONS.exams, id)

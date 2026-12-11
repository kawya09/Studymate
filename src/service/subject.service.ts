import type { Subject, SubjectInput } from "@/types"
import { DEFAULT_SUBJECT_COLOR } from "@/constants/theme"
import {
  COLLECTIONS,
  asString,
  createUserDoc,
  removeUserDoc,
  subscribeToUserCollection,
  updateUserDoc
} from "./firestore"

export const subscribeSubjects = (
  uid: string,
  onData: (subjects: Subject[]) => void,
  onError: (error: unknown) => void
) =>
  subscribeToUserCollection<Subject>(
    COLLECTIONS.subjects,
    uid,
    (id, d) => ({
      id,
      userId: asString(d.userId),
      name: asString(d.name, "Untitled subject"),
      description: asString(d.description),
      color: asString(d.color, DEFAULT_SUBJECT_COLOR),
      createdAt: asString(d.createdAt)
    }),
    onData,
    onError
  )

export const addSubject = (input: SubjectInput) => createUserDoc(COLLECTIONS.subjects, input)
export const updateSubject = (id: string, input: SubjectInput) =>
  updateUserDoc(COLLECTIONS.subjects, id, input)
export const deleteSubject = (id: string) => removeUserDoc(COLLECTIONS.subjects, id)

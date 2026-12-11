import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type Unsubscribe
} from "firebase/firestore"
import { auth, db } from "./firebase"

export const COLLECTIONS = {
  users: "users",
  tasks: "tasks",
  subjects: "subjects",
  sessions: "studySessions",
  exams: "exams"
} as const

export type CollectionName = (typeof COLLECTIONS)[keyof typeof COLLECTIONS]

/** The signed-in student's id. Throws if nobody is signed in. */
export const requireUid = () => {
  const user = auth.currentUser
  if (!user) throw new Error("You need to be signed in to do that.")
  return user.uid
}

/** Defensive readers so older/partial documents never crash the UI. */
export const asString = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback
export const asBoolean = (value: unknown, fallback = false) =>
  typeof value === "boolean" ? value : fallback

export const subscribeToUserCollection = <T>(
  name: CollectionName,
  uid: string,
  mapDoc: (id: string, data: DocumentData) => T,
  onData: (items: T[]) => void,
  onError: (error: unknown) => void
): Unsubscribe => {
  // Filtering on userId only (no orderBy) means no composite index is needed.
  const q = query(collection(db, name), where("userId", "==", uid))
  return onSnapshot(
    q,
    (snapshot) => onData(snapshot.docs.map((d) => mapDoc(d.id, d.data()))),
    onError
  )
}

/**
 * Firestore only resolves a write once the server has confirmed it, which never
 * happens while the device is offline. Local listeners already show the change
 * straight away (and Firestore syncs it later), so after `ms` we stop waiting
 * instead of leaving the student staring at a spinner. Real failures such as
 * permission-denied still reject.
 */
const settleWithin = <T>(promise: Promise<T>, ms = 8000) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    promise.then(
      () => {
        clearTimeout(timer)
        resolve()
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      }
    )
  })

export const createUserDoc = async (name: CollectionName, data: DocumentData) => {
  const uid = requireUid()
  const ref = doc(collection(db, name))
  await settleWithin(
    setDoc(ref, { ...data, userId: uid, createdAt: new Date().toISOString() })
  )
  return ref.id
}

export const updateUserDoc = async (name: CollectionName, id: string, data: DocumentData) => {
  requireUid()
  // userId is deliberately never part of an update, so a document can't change owner.
  await settleWithin(updateDoc(doc(db, name, id), { ...data, updatedAt: new Date().toISOString() }))
}

export const removeUserDoc = async (name: CollectionName, id: string) => {
  requireUid()
  await settleWithin(deleteDoc(doc(db, name, id)))
}

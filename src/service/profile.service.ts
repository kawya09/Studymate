import { doc, onSnapshot, setDoc, type Unsubscribe } from "firebase/firestore"
import { db } from "./firebase"
import { COLLECTIONS, requireUid } from "./firestore"
import { DEFAULT_DAILY_GOAL_HOURS } from "@/constants/theme"
import type { UserProfile } from "@/types"

export const DEFAULT_PROFILE: UserProfile = {
  institution: "",
  program: "",
  dailyGoalHours: DEFAULT_DAILY_GOAL_HOURS
}

export const subscribeProfile = (
  uid: string,
  onData: (profile: UserProfile) => void,
  onError: (error: unknown) => void
): Unsubscribe =>
  onSnapshot(
    doc(db, COLLECTIONS.users, uid),
    (snap) => {
      const data = snap.data()
      const goal = Number(data?.dailyGoalHours)
      onData({
        institution: typeof data?.institution === "string" ? data.institution : "",
        program: typeof data?.program === "string" ? data.program : "",
        dailyGoalHours: goal > 0 ? goal : DEFAULT_PROFILE.dailyGoalHours
      })
    },
    onError
  )

export const saveProfile = async (profile: UserProfile) => {
  const uid = requireUid()
  await setDoc(
    doc(db, COLLECTIONS.users, uid),
    { ...profile, updatedAt: new Date().toISOString() },
    { merge: true }
  )
}

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "firebase/auth"
import { auth } from "./firebase"
import { saveProfile } from "./profile.service"
import { DEFAULT_DAILY_GOAL_HOURS } from "@/constants/theme"

export const register = async (name: string, email: string, password: string) => {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
  await updateProfile(cred.user, { displayName: name.trim() })
  try {
    await saveProfile({ institution: "", program: "", dailyGoalHours: DEFAULT_DAILY_GOAL_HOURS })
  } catch {
    // The profile document is optional; the account itself was created successfully.
  }
  return cred.user
}

export const login = async (email: string, password: string) => {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
  return cred.user
}

export const logout = () => signOut(auth)

export const updateDisplayName = async (name: string) => {
  const user = auth.currentUser
  if (!user) throw new Error("You need to be signed in to do that.")
  await updateProfile(user, { displayName: name.trim() })
  await user.reload()
}

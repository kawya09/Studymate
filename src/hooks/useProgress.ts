import { useMemo } from "react"
import { useStudyData } from "./useStudyData"
import { calculateProgress } from "@/service/progress.service"

/** Progress statistics derived from the student's live Firestore data. */
export const useProgress = () => {
  const { tasks, sessions, subjects, profile } = useStudyData()
  return useMemo(
    () => calculateProgress({ tasks, sessions, subjects }, profile.dailyGoalHours),
    [tasks, sessions, subjects, profile.dailyGoalHours]
  )
}

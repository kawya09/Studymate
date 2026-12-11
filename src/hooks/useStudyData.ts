import { StudyDataContext } from "@/context/StudyDataContext"
import { useContext } from "react"

export const useStudyData = () => useContext(StudyDataContext)

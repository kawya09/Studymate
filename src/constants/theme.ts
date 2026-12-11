import type { TaskPriority, TaskStatus } from "@/types"

/**
 * StudyMate design tokens for places where a Tailwind class can't be used
 * (icon colours, ActivityIndicator, placeholder text, inline styles).
 * Keep in sync with tailwind.config.js.
 */
export const Colors = {
  primary: "#16834A",
  primaryDark: "#075C36",
  primaryLight: "#E4F5E9",
  secondary: "#FFD447",
  secondaryLight: "#FFF8D9",
  background: "#F7FAF5",
  white: "#FFFFFF",
  ink: "#183B2B",
  inkSoft: "#557061",
  inkFaint: "#8CA394",
  line: "#DCE8DD",
  danger: "#C0392B",
  dangerLight: "#FDECEA"
} as const

/** Colours a student can pick for a subject. */
export const SUBJECT_COLORS = [
  "#16834A",
  "#E6A700",
  "#2F80ED",
  "#9B51E0",
  "#E0457B",
  "#F2994A",
  "#00A3A3",
  "#6B8E23",
  "#C0392B",
  "#5D6D7E"
] as const

export const DEFAULT_SUBJECT_COLOR = SUBJECT_COLORS[0]
export const FALLBACK_SUBJECT_COLOR = "#8CA394"

export const PRIORITIES: {
  value: TaskPriority
  label: string
  color: string
  background: string
}[] = [
  { value: "high", label: "High", color: "#C0392B", background: "#FDECEA" },
  { value: "medium", label: "Medium", color: "#8A6A00", background: "#FFF8D9" },
  { value: "low", label: "Low", color: "#16834A", background: "#E4F5E9" }
]

export const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2
}

export const STATUSES: { value: TaskStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" }
]

export const DEFAULT_DAILY_GOAL_HOURS = 2

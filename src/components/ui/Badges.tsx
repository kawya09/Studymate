import { Text, View } from "react-native"
import { PRIORITIES, FALLBACK_SUBJECT_COLOR } from "@/constants/theme"
import type { TaskPriority } from "@/types"

export const SubjectTag = ({ name, color }: { name: string; color?: string }) => (
  <View className="flex-row items-center bg-primary-light rounded-full px-2.5 py-1 self-start">
    <View
      className="w-2 h-2 rounded-full mr-1.5"
      style={{ backgroundColor: color ?? FALLBACK_SUBJECT_COLOR }}
    />
    <Text className="text-xs font-semibold text-primary-dark" numberOfLines={1}>
      {name || "No subject"}
    </Text>
  </View>
)

export const PriorityBadge = ({ priority }: { priority: TaskPriority }) => {
  const meta = PRIORITIES.find((p) => p.value === priority) ?? PRIORITIES[1]
  return (
    <View className="rounded-full px-2.5 py-1 self-start" style={{ backgroundColor: meta.background }}>
      <Text className="text-xs font-bold" style={{ color: meta.color }}>
        {meta.label}
      </Text>
    </View>
  )
}

export const Pill = ({
  label,
  tone = "green"
}: {
  label: string
  tone?: "green" | "yellow" | "red"
}) => {
  const cls = {
    green: ["bg-primary-light", "text-primary-dark"],
    yellow: ["bg-secondary-light", "text-[#8A6A00]"],
    red: ["bg-danger-light", "text-danger"]
  }[tone]
  return (
    <View className={`rounded-full px-2.5 py-1 self-start ${cls[0]}`}>
      <Text className={`text-xs font-bold ${cls[1]}`}>{label}</Text>
    </View>
  )
}

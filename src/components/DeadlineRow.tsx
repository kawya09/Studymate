import { Pressable, Text, View } from "react-native"
import type { Deadline } from "@/service/progress.service"
import { Icon } from "@/components/ui/Icon"
import { Colors, FALLBACK_SUBJECT_COLOR } from "@/constants/theme"
import { describeDaysUntil, formatShortDate } from "@/utils/date"

export const DeadlineRow = ({
  deadline,
  color,
  onPress
}: {
  deadline: Deadline
  color?: string
  onPress: () => void
}) => {
  const overdue = deadline.daysLeft < 0
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="flex-row items-center bg-white rounded-2xl border border-line p-3.5 mb-2.5 active:opacity-80"
    >
      <View
        className="w-10 h-10 rounded-xl items-center justify-center mr-3"
        style={{ backgroundColor: color ?? FALLBACK_SUBJECT_COLOR }}
      >
        <Icon name={deadline.kind === "exam" ? "quiz" : "assignment"} size={20} color={Colors.white} />
      </View>
      <View className="flex-1">
        <Text className="text-base font-bold text-ink" numberOfLines={1}>
          {deadline.title}
        </Text>
        <Text className="text-xs text-ink-soft mt-0.5">
          {formatShortDate(deadline.date)}
          {deadline.subjectName ? `  -  ${deadline.subjectName}` : ""}
        </Text>
      </View>
      <View
        className={`rounded-full px-3 py-1.5 ${
          overdue ? "bg-danger-light" : deadline.daysLeft <= 1 ? "bg-secondary" : "bg-primary-light"
        }`}
      >
        <Text
          className={`text-xs font-bold ${
            overdue ? "text-danger" : "text-primary-dark"
          }`}
        >
          {overdue ? "Overdue" : describeDaysUntil(deadline.daysLeft)}
        </Text>
      </View>
    </Pressable>
  )
}

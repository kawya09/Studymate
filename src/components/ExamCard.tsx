import { Text, View } from "react-native"
import type { Exam } from "@/types"
import { Card } from "@/components/ui/Card"
import { SubjectTag } from "@/components/ui/Badges"
import { IconButton } from "@/components/IconButton"
import { Colors } from "@/constants/theme"
import { daysUntil, formatShortDate, formatTime } from "@/utils/date"

interface ExamCardProps {
  exam: Exam
  subjectColor?: string
  onEdit: () => void
  onDelete: () => void
}

export const ExamCard = ({ exam, subjectColor, onEdit, onDelete }: ExamCardProps) => {
  const days = daysUntil(exam.date)
  const past = days < 0
  const soon = !past && days <= 3

  return (
    <Card onPress={onEdit} accessibilityLabel={`Edit ${exam.subjectName} exam`} className="mb-3">
      <View className="flex-row items-center">
        <View
          className={`w-20 h-20 rounded-3xl items-center justify-center mr-4 ${
            past ? "bg-primary-light" : soon ? "bg-secondary" : "bg-primary"
          }`}
        >
          <Text
            className={`text-3xl font-extrabold ${
              past ? "text-ink-soft" : soon ? "text-primary-dark" : "text-white"
            }`}
          >
            {past ? "Done" : days}
          </Text>
          {!past && (
            <Text className={`text-xs font-bold ${soon ? "text-primary-dark" : "text-white/80"}`}>
              {days === 0 ? "today" : days === 1 ? "day left" : "days left"}
            </Text>
          )}
        </View>
        <View className="flex-1">
          <SubjectTag name={exam.subjectName} color={subjectColor} />
          <Text className="text-base font-bold text-ink mt-2">
            {formatShortDate(exam.date, true)}
          </Text>
          <Text className="text-sm text-ink-soft">{formatTime(exam.time)}</Text>
          {exam.description ? (
            <Text className="text-sm text-ink-soft mt-1" numberOfLines={2}>
              {exam.description}
            </Text>
          ) : null}
        </View>
        <IconButton name="delete-outline" label={`Delete ${exam.subjectName} exam`} onPress={onDelete} color={Colors.danger} />
      </View>
    </Card>
  )
}

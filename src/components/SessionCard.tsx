import { Pressable, Text, View } from "react-native"
import type { StudySession } from "@/types"
import { Card } from "@/components/ui/Card"
import { Icon } from "@/components/ui/Icon"
import { SubjectTag } from "@/components/ui/Badges"
import { IconButton } from "@/components/IconButton"
import { Colors, FALLBACK_SUBJECT_COLOR } from "@/constants/theme"
import { formatDuration, formatShortDate, formatTime, minutesBetween } from "@/utils/date"

interface SessionCardProps {
  session: StudySession
  subjectColor?: string
  /** Show the date (used in the weekly view where several days are listed). */
  showDate?: boolean
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

export const SessionCard = ({
  session,
  subjectColor,
  showDate = false,
  onToggle,
  onEdit,
  onDelete
}: SessionCardProps) => {
  const color = subjectColor ?? FALLBACK_SUBJECT_COLOR
  return (
    <Card onPress={onEdit} accessibilityLabel={`Edit study session for ${session.subjectName}`} className="mb-3 overflow-hidden">
      <View className="flex-row">
        <View className="w-1.5 rounded-full mr-3" style={{ backgroundColor: color }} />
        <View className="flex-1">
          <Text className="text-xs font-semibold text-ink-soft">
            {showDate ? `${formatShortDate(session.date)}  -  ` : ""}
            {formatDuration(minutesBetween(session.startTime, session.endTime))}
          </Text>
          <Text
            className={`text-lg font-extrabold mt-0.5 ${session.completed ? "text-ink-faint" : "text-primary-dark"}`}
          >
            {formatTime(session.startTime)} to {formatTime(session.endTime)}
          </Text>
          <View className="mt-2">
            <SubjectTag name={session.subjectName} color={color} />
          </View>
          {session.notes ? (
            <Text className="text-sm text-ink-soft mt-2" numberOfLines={2}>
              {session.notes}
            </Text>
          ) : null}
        </View>
        <View className="items-center justify-between">
          <Pressable
            onPress={onToggle}
            hitSlop={8}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: session.completed }}
            accessibilityLabel={session.completed ? "Mark session as not done" : "Mark session as done"}
          >
            <Icon
              name={session.completed ? "check-circle" : "radio-button-unchecked"}
              size={28}
              color={session.completed ? Colors.primary : Colors.inkFaint}
            />
          </Pressable>
          <IconButton name="delete-outline" label="Delete session" onPress={onDelete} color={Colors.danger} />
        </View>
      </View>
    </Card>
  )
}

import { Pressable, Text, View } from "react-native"
import type { Task } from "@/types"
import { Card } from "@/components/ui/Card"
import { Icon } from "@/components/ui/Icon"
import { PriorityBadge, Pill, SubjectTag } from "@/components/ui/Badges"
import { IconButton } from "@/components/IconButton"
import { Colors } from "@/constants/theme"
import { daysUntil, describeDaysUntil, formatShortDate } from "@/utils/date"

interface TaskCardProps {
  task: Task
  subjectColor?: string
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

export const TaskCard = ({ task, subjectColor, onToggle, onEdit, onDelete }: TaskCardProps) => {
  const done = task.status === "completed"
  const days = task.dueDate ? daysUntil(task.dueDate) : Number.NaN
  const overdue = !done && days < 0
  const dueTone = done ? "green" : overdue ? "red" : days <= 1 ? "yellow" : "green"

  return (
    <Card onPress={onEdit} accessibilityLabel={`Edit task ${task.title}`} className="mb-3">
      <View className="flex-row items-start">
        <Pressable
          onPress={onToggle}
          hitSlop={8}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: done }}
          accessibilityLabel={done ? "Mark as pending" : "Mark as completed"}
          className="mr-3 mt-0.5"
        >
          <Icon
            name={done ? "check-circle" : "radio-button-unchecked"}
            size={28}
            color={done ? Colors.primary : Colors.inkFaint}
          />
        </Pressable>
        <View className="flex-1">
          <Text
            className={`text-base font-bold ${done ? "text-ink-faint line-through" : "text-ink"}`}
            numberOfLines={2}
          >
            {task.title}
          </Text>
          {task.description ? (
            <Text className="text-sm text-ink-soft mt-1" numberOfLines={2}>
              {task.description}
            </Text>
          ) : null}
          <View className="flex-row flex-wrap items-center gap-2 mt-3">
            <SubjectTag name={task.subjectName} color={subjectColor} />
            <PriorityBadge priority={task.priority} />
            {task.dueDate ? (
              <Pill
                tone={dueTone}
                label={
                  done
                    ? formatShortDate(task.dueDate)
                    : overdue
                      ? `Overdue - ${formatShortDate(task.dueDate)}`
                      : `${describeDaysUntil(days)} - ${formatShortDate(task.dueDate)}`
                }
              />
            ) : null}
          </View>
        </View>
        <IconButton name="delete-outline" label={`Delete task ${task.title}`} onPress={onDelete} color={Colors.danger} />
      </View>
    </Card>
  )
}

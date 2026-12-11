import { Text, View } from "react-native"
import type { Subject } from "@/types"
import { Card } from "@/components/ui/Card"
import { IconButton } from "@/components/IconButton"
import { Colors } from "@/constants/theme"

interface SubjectCardProps {
  subject: Subject
  taskCount: number
  onEdit: () => void
  onDelete: () => void
}

export const SubjectCard = ({ subject, taskCount, onEdit, onDelete }: SubjectCardProps) => (
  <Card onPress={onEdit} accessibilityLabel={`Edit subject ${subject.name}`} className="mb-3">
    <View className="flex-row items-center">
      <View
        className="w-14 h-14 rounded-2xl items-center justify-center mr-4"
        style={{ backgroundColor: subject.color }}
      >
        <Text className="text-white text-2xl font-extrabold">
          {subject.name.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-base font-bold text-ink" numberOfLines={1}>
          {subject.name}
        </Text>
        {subject.description ? (
          <Text className="text-sm text-ink-soft mt-0.5" numberOfLines={2}>
            {subject.description}
          </Text>
        ) : null}
        <Text className="text-xs font-semibold text-primary mt-1">
          {taskCount} {taskCount === 1 ? "task" : "tasks"}
        </Text>
      </View>
      <IconButton name="delete-outline" label={`Delete subject ${subject.name}`} onPress={onDelete} color={Colors.danger} />
    </View>
  </Card>
)

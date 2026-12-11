import { Text, View } from "react-native"
import { Icon, type IconName } from "./Icon"
import { Button } from "./Button"
import { Colors } from "@/constants/theme"

interface EmptyStateProps {
  icon: IconName
  title: string
  message: string
  actionLabel?: string
  onAction?: () => void
}

export const EmptyState = ({ icon, title, message, actionLabel, onAction }: EmptyStateProps) => (
  <View className="items-center px-6 py-10">
    <View className="w-24 h-24 rounded-full bg-secondary-light items-center justify-center mb-5">
      <View className="w-16 h-16 rounded-full bg-secondary items-center justify-center">
        <Icon name={icon} size={32} color={Colors.primaryDark} />
      </View>
    </View>
    <Text className="text-xl font-bold text-ink text-center">{title}</Text>
    <Text className="text-base text-ink-soft text-center mt-2 leading-6">{message}</Text>
    {actionLabel && onAction ? (
      <Button title={actionLabel} onPress={onAction} icon="add" className="mt-6" />
    ) : null}
  </View>
)

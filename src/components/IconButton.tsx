import { Pressable } from "react-native"
import { Icon, type IconName } from "@/components/ui/Icon"
import { Colors } from "@/constants/theme"

export const IconButton = ({
  name,
  label,
  onPress,
  color = Colors.inkSoft
}: {
  name: IconName
  label: string
  onPress: () => void
  color?: string
}) => (
  <Pressable
    onPress={onPress}
    hitSlop={8}
    accessibilityRole="button"
    accessibilityLabel={label}
    className="w-9 h-9 rounded-xl items-center justify-center active:bg-primary-light"
  >
    <Icon name={name} size={20} color={color} />
  </Pressable>
)

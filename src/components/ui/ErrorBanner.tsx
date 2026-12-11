import { Text, View } from "react-native"
import { Icon } from "./Icon"
import { Colors } from "@/constants/theme"

export const ErrorBanner = ({ message }: { message: string | null }) =>
  message ? (
    <View className="flex-row items-start bg-danger-light rounded-2xl px-4 py-3 mb-4">
      <Icon name="error-outline" size={20} color={Colors.danger} />
      <Text className="flex-1 ml-2.5 text-sm text-danger font-medium leading-5">{message}</Text>
    </View>
  ) : null

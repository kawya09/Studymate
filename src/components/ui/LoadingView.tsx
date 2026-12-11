import { ActivityIndicator, Text, View } from "react-native"
import { Colors } from "@/constants/theme"

export const LoadingView = ({ message = "Loading" }: { message?: string }) => (
  <View className="flex-1 items-center justify-center bg-surface py-16">
    <ActivityIndicator size="large" color={Colors.primary} />
    <Text className="text-ink-soft text-sm font-medium mt-3">{message}</Text>
  </View>
)

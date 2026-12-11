import type { ReactNode } from "react"
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Icon } from "@/components/ui/Icon"
import { Colors } from "@/constants/theme"

interface AuthShellProps {
  title: string
  subtitle: string
  children: ReactNode
}

/** Dark-green brand header with the form sheet rising over it. Used by login and register. */
export const AuthShell = ({ title, subtitle, children }: AuthShellProps) => {
  const insets = useSafeAreaInsets()
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-primary-dark"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pb-8" style={{ paddingTop: insets.top + 28 }}>
          <View className="flex-row items-center mb-8">
            <View className="w-12 h-12 rounded-2xl bg-secondary items-center justify-center">
              <Icon name="school" size={28} color={Colors.primaryDark} />
            </View>
            <View className="ml-3">
              <Text className="text-white text-2xl font-extrabold">StudyMate</Text>
              <Text className="text-white/70 text-xs font-medium">Smart Student Planner</Text>
            </View>
          </View>
          <Text className="text-white text-4xl font-extrabold">{title}</Text>
          <Text className="text-white/75 text-base mt-2 leading-6">{subtitle}</Text>
        </View>

        <View
          className="flex-1 bg-surface px-6 pt-8"
          style={{
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            paddingBottom: insets.bottom + 32
          }}
        >
          <View style={{ width: "100%", maxWidth: 480, alignSelf: "center" }}>{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

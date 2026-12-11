import type { ReactNode } from "react"
import { Pressable, ScrollView, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Icon, type IconName } from "./Icon"
import { Colors } from "@/constants/theme"

interface ScreenProps {
  children: ReactNode
  /** Wrap children in a ScrollView (default). */
  scroll?: boolean
  /** Extended floating action button pinned to the bottom-right. */
  fab?: { label: string; onPress: () => void; icon?: IconName }
}

/** Page container: background, safe-area padding, readable width on tablets. */
export const Screen = ({ children, scroll = true, fab }: ScreenProps) => {
  const insets = useSafeAreaInsets()
  const content = (
    <View style={{ width: "100%", maxWidth: 720, alignSelf: "center" }}>{children}</View>
  )
  return (
    <View className="flex-1 bg-surface" style={{ paddingTop: insets.top }}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: fab ? 112 : 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      ) : (
        <View className="flex-1 p-5">{content}</View>
      )}
      {fab && (
        <Pressable
          onPress={fab.onPress}
          accessibilityRole="button"
          accessibilityLabel={fab.label}
          className="absolute right-5 bottom-6 flex-row items-center bg-secondary rounded-full pl-4 pr-5 py-3.5 active:opacity-80"
          style={{
            elevation: 4,
            shadowColor: Colors.primaryDark,
            shadowOpacity: 0.25,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 4 }
          }}
        >
          <Icon name={fab.icon ?? "add"} size={22} color={Colors.primaryDark} />
          <Text className="text-primary-dark font-bold text-base ml-1.5">{fab.label}</Text>
        </Pressable>
      )}
    </View>
  )
}

interface ScreenHeaderProps {
  title: string
  subtitle?: string
  onBack?: () => void
  action?: ReactNode
}

export const ScreenHeader = ({ title, subtitle, onBack, action }: ScreenHeaderProps) => (
  <View className="flex-row items-center mb-5">
    {onBack && (
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        className="w-11 h-11 rounded-2xl bg-white border border-line items-center justify-center mr-3 active:opacity-70"
      >
        <Icon name="arrow-back" size={22} color={Colors.primaryDark} />
      </Pressable>
    )}
    <View className="flex-1">
      <Text className="text-3xl font-extrabold text-primary-dark" numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? <Text className="text-sm text-ink-soft mt-0.5">{subtitle}</Text> : null}
    </View>
    {action}
  </View>
)

export const SectionHeader = ({
  title,
  actionLabel,
  onAction
}: {
  title: string
  actionLabel?: string
  onAction?: () => void
}) => (
  <View className="flex-row items-center justify-between mt-6 mb-3">
    <Text className="text-lg font-bold text-ink">{title}</Text>
    {actionLabel && onAction ? (
      <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
        <Text className="text-primary font-bold text-sm">{actionLabel}</Text>
      </Pressable>
    ) : null}
  </View>
)
